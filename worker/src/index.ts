import { Hono } from 'hono';
import { cors } from 'hono/cors';

type JsonBody = Record<string, any>;
const readJson = async (c: { req: { json: () => Promise<unknown> } }): Promise<JsonBody> =>
  (await c.req.json()) as JsonBody;

type Bindings = {
  DB: D1Database;
};

const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'https://hr.wearenexvora.in',
  'https://nexvora-hr-portal-sudarshan-chandan.vercel.app',
  'https://nexvora-hr-portal-sudarshan-chandanaky-kkbcesbbh.vercel.app',
]);

const app = new Hono<{ Bindings: Bindings }>();

app.use(
  '/api/*',
  cors({
    origin: (origin) => {
      if (!origin) return null;
      if (ALLOWED_ORIGINS.has(origin)) return origin;
      try {
        const { hostname, protocol } = new URL(origin);
        if (protocol === 'https:' && hostname.endsWith('.vercel.app')) {
          return origin;
        }
      } catch {
        return null;
      }
      return null;
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

const parseJsonArray = (raw: unknown): string[] => {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const uid = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

const hashPassword = async (password: string): Promise<string> => {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const getBearerToken = (authHeader: string | undefined): string => {
  if (!authHeader) return '';
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
};

app.get('/api/health', async (c) => {
  const result = await c.env.DB.prepare('SELECT 1 as ok').first();
  return c.json({ status: 'ok', db: result?.ok === 1 });
});

// POST /api/auth/login
app.post('/api/auth/login', async (c) => {
  const body = await readJson(c);
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const selectedRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : '';

  if (!username || !password || !selectedRole) {
    return c.json({ error: 'Username, password, and role are required' }, 400);
  }

  const user = await c.env.DB.prepare(
    `SELECT u.id, u.person_id, u.username, u.password_hash, u.role, p.name, p.email, p.department
     FROM users u
     JOIN people p ON p.id = u.person_id
     WHERE LOWER(u.username) = ?`
  )
    .bind(username)
    .first<Record<string, string>>();

  if (!user) {
    return c.json({ error: 'Invalid username or password' }, 401);
  }

  const inputHash = await hashPassword(password);
  if (inputHash !== user.password_hash) {
    return c.json({ error: 'Invalid username or password' }, 401);
  }

  if (user.role !== selectedRole) {
    return c.json({ error: `This account is not registered as ${selectedRole}` }, 403);
  }

  const token = crypto.randomUUID() + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  await c.env.DB.prepare(
    `INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`
  )
    .bind(token, user.id, expiresAt)
    .run();

  return c.json({
    token,
    user: {
      id: user.id,
      person_id: user.person_id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email,
      department: user.department,
    },
  });
});

// GET /api/auth/me
app.get('/api/auth/me', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  if (!token) return c.json({ error: 'Unauthorized' }, 401);

  const session = await c.env.DB.prepare(
    `SELECT u.id, u.person_id, u.username, u.role, p.name, p.email, p.department, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     JOIN people p ON p.id = u.person_id
     WHERE s.token = ?`
  )
    .bind(token)
    .first<Record<string, string>>();

  if (!session || new Date(session.expires_at).getTime() < Date.now()) {
    return c.json({ error: 'Session expired' }, 401);
  }

  return c.json({
    user: {
      id: session.id,
      person_id: session.person_id,
      username: session.username,
      role: session.role,
      name: session.name,
      email: session.email,
      department: session.department,
    },
  });
});

// POST /api/auth/logout
app.post('/api/auth/logout', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  if (token) {
    await c.env.DB.prepare(`DELETE FROM sessions WHERE token = ?`).bind(token).run();
  }
  return c.json({ ok: true });
});

app.get('/api/people', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT id, name, email, role, type, status, department, created_at, updated_at
     FROM people
     ORDER BY CASE WHEN id GLOB 'p[0-9]*' THEN CAST(SUBSTR(id, 2) AS INTEGER) ELSE 999999 END ASC, name ASC`
  ).all();
  return c.json(results);
});

app.post('/api/people', async (c) => {
  const body = await readJson(c);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';

  if (!name || !email) {
    return c.json({ error: 'name and email are required' }, 400);
  }

  const maxAttempts = 5;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const row = await c.env.DB.prepare(
      `SELECT MAX(CAST(SUBSTR(id, 2) AS INTEGER)) AS max_num
       FROM people
       WHERE id GLOB 'p[0-9]*'`
    ).first<{ max_num: number | null }>();

    const nextNum = (row?.max_num ?? 0) + 1;
    const id = `p${nextNum}`;

    try {
      await c.env.DB.prepare(
        `INSERT INTO people (id, name, email, role, type, status, department)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        name,
        email,
        body.role || 'Employee',
        body.type || 'Employee',
        body.status || 'Active',
        body.department || null
      ).run();

      const created = await c.env.DB.prepare('SELECT * FROM people WHERE id = ?').bind(id).first();
      return c.json(created, 201);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isIdConflict =
        msg.includes('UNIQUE constraint failed') && msg.includes('people.id');
      const isEmailConflict =
        msg.includes('UNIQUE constraint failed') && msg.includes('people.email');

      if (isEmailConflict) {
        return c.json({ error: 'A person with this email already exists' }, 409);
      }
      if (!isIdConflict || attempt === maxAttempts - 1) {
        return c.json({ error: msg }, isIdConflict ? 409 : 500);
      }
    }
  }

  return c.json({ error: 'Could not allocate sequential person id' }, 409);
});

app.patch('/api/people/:id', async (c) => {
  const id = c.req.param('id');
  const body = await readJson(c);
  await c.env.DB.prepare(
    `UPDATE people
     SET name = COALESCE(?, name),
         role = COALESCE(?, role),
         type = COALESCE(?, type),
         status = COALESCE(?, status),
         department = COALESCE(?, department),
         updated_at = datetime('now')
     WHERE id = ?`
  ).bind(
    body.name ?? null,
    body.role ?? null,
    body.type ?? null,
    body.status ?? null,
    body.department ?? null,
    id
  ).run();
  const updated = await c.env.DB.prepare('SELECT * FROM people WHERE id = ?').bind(id).first();
  return updated ? c.json(updated) : c.json({ error: 'Not found' }, 404);
});

app.get('/api/tasks', async (c) => {
  const { results: tasks } = await c.env.DB.prepare(
    'SELECT * FROM tasks ORDER BY created_at DESC'
  ).all();
  const { results: assignees } = await c.env.DB.prepare(
    `SELECT ta.*, p.name as person_name, p.role as person_role, p.email as person_email
     FROM task_assignees ta
     JOIN people p ON p.id = ta.person_id`
  ).all();

  const byTask = new Map<string, unknown[]>();
  for (const row of assignees as Array<Record<string, unknown>>) {
    const tid = String(row.task_id);
    const list = byTask.get(tid) ?? [];
    list.push({ ...row, work_links: parseJsonArray(row.work_links) });
    byTask.set(tid, list);
  }

  return c.json(
    (tasks as Array<Record<string, unknown>>).map((t) => ({
      ...t,
      reference_links: parseJsonArray(t.reference_links),
      assignees: byTask.get(String(t.id)) ?? [],
    }))
  );
});

app.get('/api/tasks/:id', async (c) => {
  const id = c.req.param('id');
  const task = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(id).first();
  if (!task) return c.json({ error: 'Task not found' }, 404);

  const { results: assignees } = await c.env.DB.prepare(
    `SELECT ta.*, p.name as person_name, p.role as person_role
     FROM task_assignees ta
     JOIN people p ON p.id = ta.person_id
     WHERE ta.task_id = ?`
  ).bind(id).all();

  const { results: comments } = await c.env.DB.prepare(
    `SELECT c.*, p.name as author_name, p.role as author_role
     FROM comments c
     JOIN people p ON p.id = c.author_id
     WHERE c.task_id = ?
     ORDER BY c.created_at ASC`
  ).bind(id).all();

  const { results: activity } = await c.env.DB.prepare(
    `SELECT a.*, p.name as actor_name
     FROM activity_log a
     JOIN people p ON p.id = a.actor_id
     WHERE a.task_id = ?
     ORDER BY a.created_at DESC`
  ).bind(id).all();

  return c.json({
    ...task,
    reference_links: parseJsonArray(task.reference_links),
    assignees: (assignees as Array<Record<string, unknown>>).map((a) => ({
      ...a,
      work_links: parseJsonArray(a.work_links),
    })),
    comments,
    activity,
  });
});

app.post('/api/tasks', async (c) => {
  const body = await readJson(c);
  const taskId = body.id || uid('t');
  const assigneeIds: string[] = Array.isArray(body.assignee_ids) ? body.assignee_ids : [];
  const refLinks = JSON.stringify(Array.isArray(body.reference_links) ? body.reference_links : []);

  const stmts = [
    c.env.DB.prepare(
      `INSERT INTO tasks (id, title, description, priority, due_date, reference_links, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      taskId,
      body.title,
      body.description || '',
      body.priority || 'Medium',
      body.due_date || null,
      refLinks,
      body.created_by
    ),
    c.env.DB.prepare(
      `INSERT INTO activity_log (id, task_id, actor_id, action, detail)
       VALUES (?, ?, ?, 'task_created', ?)`
    ).bind(uid('a'), taskId, body.created_by, `Created task ${body.title}`),
  ];

  for (const personId of assigneeIds) {
    stmts.push(
      c.env.DB.prepare(
        `INSERT INTO task_assignees (id, task_id, person_id, status, work_links, progress_note)
         VALUES (?, ?, ?, 'To Do', '[]', '')`
      ).bind(uid('ta'), taskId, personId)
    );
    stmts.push(
      c.env.DB.prepare(
        `INSERT INTO notifications (id, recipient_id, title, body, task_id, is_read)
         VALUES (?, ?, 'New Task Assigned', ?, ?, 0)`
      ).bind(uid('n'), personId, `You were assigned: ${body.title}`, taskId)
    );
  }

  await c.env.DB.batch(stmts);
  return c.json({ id: taskId }, 201);
});

app.patch('/api/tasks/:taskId/assignees/:personId', async (c) => {
  const { taskId, personId } = c.req.param();
  const body = await readJson(c);
  const workLinksJson = Array.isArray(body.work_links) ? JSON.stringify(body.work_links) : null;

  await c.env.DB.prepare(
    `UPDATE task_assignees
     SET status = COALESCE(?, status),
         work_links = COALESCE(?, work_links),
         progress_note = COALESCE(?, progress_note),
         updated_at = datetime('now')
     WHERE task_id = ? AND person_id = ?`
  ).bind(
    body.status ?? null,
    workLinksJson,
    body.progress_note ?? null,
    taskId,
    personId
  ).run();

  if (body.actor_id && body.status) {
    await c.env.DB.prepare(
      `INSERT INTO activity_log (id, task_id, actor_id, action, detail)
       VALUES (?, ?, ?, 'status_changed', ?)`
    ).bind(uid('a'), taskId, body.actor_id, `Updated assignee ${personId} status to ${body.status}`).run();
  }

  const updated = await c.env.DB.prepare(
    'SELECT * FROM task_assignees WHERE task_id = ? AND person_id = ?'
  ).bind(taskId, personId).first();
  return updated ? c.json({ ...updated, work_links: parseJsonArray(updated.work_links) }) : c.json({ error: 'Not found' }, 404);
});

app.post('/api/tasks/:taskId/review', async (c) => {
  const taskId = c.req.param('taskId');
  const body = await readJson(c);
  const decision: 'approve' | 'send_back' = body.decision;
  const nextStatus = decision === 'approve' ? 'Done' : 'In Progress';
  const kind = decision === 'approve' ? 'approval' : 'send_back';

  const stmts = [
    c.env.DB.prepare(
      `UPDATE task_assignees
       SET status = ?, updated_at = datetime('now')
       WHERE task_id = ? AND person_id = ?`
    ).bind(nextStatus, taskId, body.person_id),
    c.env.DB.prepare(
      `INSERT INTO comments (id, task_id, assignee_id, author_id, body, kind)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(uid('c'), taskId, body.assignee_id || null, body.reviewer_id, body.note || '', kind),
    c.env.DB.prepare(
      `INSERT INTO activity_log (id, task_id, actor_id, action, detail)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(
      uid('a'),
      taskId,
      body.reviewer_id,
      decision === 'approve' ? 'task_approved' : 'task_sent_back',
      body.note || `${decision} for ${body.person_id}`
    ),
    c.env.DB.prepare(
      `INSERT INTO notifications (id, recipient_id, title, body, task_id, is_read)
       VALUES (?, ?, ?, ?, ?, 0)`
    ).bind(
      uid('n'),
      body.person_id,
      decision === 'approve' ? 'Task Approved' : 'Changes Requested',
      body.note || `Your submission was ${decision === 'approve' ? 'approved' : 'sent back'}.`,
      taskId
    ),
  ];

  await c.env.DB.batch(stmts);
  return c.json({ ok: true, status: nextStatus });
});

app.post('/api/tasks/:taskId/comments', async (c) => {
  const taskId = c.req.param('taskId');
  const body = await readJson(c);
  const id = uid('c');
  await c.env.DB.prepare(
    `INSERT INTO comments (id, task_id, assignee_id, author_id, body, kind)
     VALUES (?, ?, ?, ?, ?, 'comment')`
  ).bind(id, taskId, body.assignee_id || null, body.author_id, body.body).run();
  return c.json({ id }, 201);
});

app.get('/api/notifications', async (c) => {
  const recipientId = c.req.query('recipient_id');
  const query = recipientId
    ? c.env.DB.prepare('SELECT * FROM notifications WHERE recipient_id = ? ORDER BY created_at DESC').bind(recipientId)
    : c.env.DB.prepare('SELECT * FROM notifications ORDER BY created_at DESC');
  const { results } = await query.all();
  return c.json(results);
});

app.patch('/api/notifications/:id/read', async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

export default app;