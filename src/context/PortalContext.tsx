// [SECTION 1: IMPORTS & CONTEXT INTERFACE]
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  activityLog as seedActivity,
  comments as seedComments,
  notifications as seedNotifications,
  people as seedPeople,
  tasks as seedTasks,
  type ActivityEntry,
  type Comment,
  type Department,
  type NotificationItem,
  type Person,
  type PersonStatus,
  type PersonType,
  type Priority,
  type Role,
  type Task,
  type TaskAssignee,
  type TaskStatus,
} from '@/data/mockData';
import { api } from '@/lib/api';

export interface AuthSessionUser {
  id: string;
  person_id?: string | null;
  username: string;
  role: 'admin' | 'hr' | 'employee' | 'intern';
}

interface PortalContextValue {
  role: Role;
  me: Person;
  people: Person[];
  tasks: Task[];
  comments: Comment[];
  activityLog: ActivityEntry[];
  notifications: NotificationItem[];
  apiError: string | null;
  addTask: (input: {
    title: string;
    description: string;
    assigneeIds: string[];
    department: Department;
    priority: Priority;
    dueDate: string;
    referenceLinks?: string[];
  }) => Task;
  deleteTask: (id: string) => Promise<boolean>;
  updateAssigneeStatus: (taskId: string, userId: string, status: TaskStatus) => void;
  addWorkLink: (taskId: string, userId: string, url: string) => void;
  approveAssigneeTask: (taskId: string, assigneeId: string) => void;
  sendBackAssigneeTask: (taskId: string, assigneeId: string, commentBody: string) => boolean;
  addComment: (taskId: string, body: string) => void;
  addPerson: (input: {
    name: string;
    title: string;
    role: Role;
    type: PersonType;
    department: Department;
    email: string;
    location: string;
    reportingToId: string | null;
    startDate: string;
  }) => Promise<boolean>;
  updatePerson: (id: string, updates: Partial<Omit<Person, 'id'>>) => void;
  togglePersonStatus: (id: string) => void;
  deletePerson: (id: string) => Promise<boolean>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadCount: number;
  logout: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const avatarPalette = [
  'bg-indigo-600',
  'bg-sky-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-teal-600',
];

function toDisplayRole(role?: string): Role {
  switch ((role ?? '').toLowerCase()) {
    case 'admin':
      return 'Admin';
    case 'hr':
      return 'HR';
    case 'intern':
      return 'Intern';
    default:
      return 'Employee';
  }
}

// [SECTION 2: DATE HELPERS & API MAPPERS]
function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function todayDate(): string {
  return nowStamp().slice(0, 10);
}

function mapApiPerson(row: Record<string, unknown>, idx: number): Person {
  return {
    id: String(row.id),
    name: String(row.name ?? 'Team Member'),
    title: String(row.role ?? 'Employee'),
    role: toDisplayRole(String(row.role ?? 'Employee')),
    type: (row.type as PersonType) || 'Employee',
    department: (row.department as Department) || 'Engineering',
    email: String(row.email ?? ''),
    location: 'India',
    reportingToId:
      row.reporting_to_id != null
        ? String(row.reporting_to_id)
        : row.reportingToId != null
          ? String(row.reportingToId)
          : null,
    startDate: String(row.created_at ?? todayDate()).slice(0, 10),
    status: (row.status as PersonStatus) || 'Active',
    avatarColor: avatarPalette[idx % avatarPalette.length],
  };
}

function mapApiTask(row: Record<string, unknown>, peopleById: Map<string, Person>): Task {
  const rawAssignees = Array.isArray(row.assignees)
    ? (row.assignees as Array<Record<string, unknown>>)
    : [];
  const assignees: TaskAssignee[] = rawAssignees.map((a) => ({
    userId: String(a.person_id ?? a.userId ?? ''),
    name: String(a.person_name ?? peopleById.get(String(a.person_id))?.name ?? 'Team Member'),
    status: (a.status as TaskStatus) || 'To Do',
    workLinks: Array.isArray(a.work_links) ? (a.work_links as string[]) : [],
    updatedAt: String(a.updated_at ?? todayDate()).slice(0, 10),
  }));

  const createdById = String(row.created_by ?? '');
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    department: (row.department as Department) || 'Engineering',
    priority: (row.priority as Priority) || 'Medium',
    dueDate: String(row.due_date ?? todayDate()).slice(0, 10),
    referenceLinks: Array.isArray(row.reference_links) ? (row.reference_links as string[]) : [],
    assignees,
    createdBy: peopleById.get(createdById)?.name ?? createdById,
    createdAt: String(row.created_at ?? todayDate()).slice(0, 10),
  };
}

// [SECTION 3: PROVIDER STATE & INITIAL API HYDRATION]
export function PortalProvider({
  children,
  currentUser,
  onLogout,
}: {
  children: ReactNode;
  currentUser?: AuthSessionUser | null;
  onLogout?: () => void;
}) {
  const [people, setPeople] = useState<Person[]>(seedPeople);
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [comments, setComments] = useState<Comment[]>(seedComments);
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>(seedActivity);
  const [notifications, setNotifications] = useState<NotificationItem[]>(seedNotifications);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadFromApi() {
      try {
        const [apiPeople, apiTasks, apiNotifications] = await Promise.all([
          api.getPeople(),
          api.getTasks(),
          api.getNotifications(),
        ]);
        if (!active) return;

        const mappedPeople = apiPeople.map(mapApiPerson);
        const peopleById = new Map(
          (apiPeople.length > 0 ? mappedPeople : people).map((p) => [p.id, p]),
        );
        if (apiPeople.length > 0) {
          setPeople(mappedPeople);
        }
        if (apiTasks.length > 0) {
          setTasks(apiTasks.map((t) => mapApiTask(t, peopleById)));
        }
        if (apiNotifications.length > 0) {
          setNotifications(
            apiNotifications.map((n) => ({
              id: String(n.id),
              title: String(n.title ?? ''),
              body: String(n.body ?? ''),
              time: String(n.created_at ?? 'Just now'),
              read: Boolean(n.is_read),
            })),
          );
        }
        setApiError(null);
      } catch (err) {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Unknown error while loading data.';
        console.warn('API unavailable, using local seed data:', err);
        setApiError(message);
      }
    }
    loadFromApi();
    return () => {
      active = false;
    };
  }, []);

  const role: Role = toDisplayRole(currentUser?.role);

  const me = useMemo(() => {
    if (currentUser?.person_id) {
      const matched = people.find((p) => p.id === currentUser.person_id);
      if (matched) return matched;
    }
    return people.find((p) => p.role === role) ?? people[0];
  }, [currentUser?.person_id, people, role]);

  const logout = () => {
    onLogout?.();
  };

  // [SECTION 4: ACTIVITY & NOTIFICATION HELPERS]
  const logActivity = (
    action: string,
    detail: string,
    category: ActivityEntry['category'],
  ) => {
    setActivityLog((prev) => [
      {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor: me.name,
        action,
        detail,
        timestamp: nowStamp(),
        category,
      },
      ...prev,
    ]);
  };

  const pushNotification = (title: string, body: string) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        body,
        time: nowStamp(),
        read: false,
      },
      ...prev,
    ]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    api.markNotificationRead(id).catch((err) =>
      console.error('Failed to persist notification read state:', err),
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => {
        const isVisible =
          role === 'Admin' ||
          role === 'HR' ||
          n.body.toLowerCase().includes(me.name.toLowerCase()) ||
          n.title.toLowerCase().includes('assigned');
        if (isVisible && !n.read) {
          api.markNotificationRead(n.id).catch(() => {});
          return { ...n, read: true };
        }
        return n;
      }),
    );
  };

  const visibleNotifications = useMemo(() => {
    if (role === 'Admin' || role === 'HR') return notifications;
    const myName = me.name.toLowerCase();
    return notifications.filter((n) => n.body.toLowerCase().includes(myName));
  }, [notifications, role, me.name]);

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications],
  );

  // [SECTION 5: TASK & REVIEW ACTIONS]
  const addTask: PortalContextValue['addTask'] = (input) => {
    const cleanRefs = (input.referenceLinks ?? [])
      .map((u) => u.trim())
      .filter(Boolean);

    const assignees: TaskAssignee[] = input.assigneeIds.map((userId) => {
      const person = people.find((p) => p.id === userId);
      return {
        userId,
        name: person?.name ?? 'Team Member',
        status: 'To Do',
        workLinks: [],
        updatedAt: todayDate(),
      };
    });

    const task: Task = {
      id: `t-${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      department: input.department,
      priority: input.priority,
      dueDate: input.dueDate,
      referenceLinks: cleanRefs,
      assignees,
      createdBy: me.name,
      createdAt: todayDate(),
    };

    const namesLabel =
      assignees.length > 0
        ? assignees.map((a) => a.name).join(', ')
        : 'Unassigned';

    setTasks((prev) => [task, ...prev]);
    logActivity('Created task', `Assigned "${task.title}" to ${namesLabel}`, 'Tasks');
    assignees.forEach((a) => {
      pushNotification(
        'Assigned to new task',
        `${me.name} assigned "${task.title}" to ${a.name}.`,
      );
    });

    api
      .createTask({
        id: task.id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        due_date: task.dueDate,
        reference_links: cleanRefs,
        created_by: me.id,
        assignee_ids: input.assigneeIds,
      })
      .catch((err) => console.error('Failed to persist task:', err));

    return task;
  };

  const deleteTask = async (id: string): Promise<boolean> => {
    if (role !== 'Admin') return false;
    const target = tasks.find((t) => t.id === id);
    if (!target) return false;

    setTasks((prev) => prev.filter((t) => t.id !== id));
    logActivity(
      'Deleted task',
      `Deleted task "${target.title}" (${target.id})`,
      'Tasks',
    );

    try {
      await api.deleteTask(id);
      return true;
    } catch (err) {
      console.error('Failed to delete task:', err);
      return false;
    }
  };

  const updateAssigneeStatus = (
    taskId: string,
    userId: string,
    status: TaskStatus,
  ) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        let targetName = '';
        const nextAssignees = t.assignees.map((a) => {
          if (a.userId !== userId) return a;
          targetName = a.name;
          return { ...a, status, updatedAt: todayDate() };
        });
        if (targetName) {
          logActivity(
            'Updated assignee status',
            `${targetName} moved "${t.title}" to ${status}`,
            'Tasks',
          );
          if (status === 'In Review') {
            pushNotification(
              'Task ready for review',
              `${targetName} submitted "${t.title}" for review.`,
            );
          }
        }
        return { ...t, assignees: nextAssignees };
      }),
    );

    api
      .updateAssignee(taskId, userId, {
        status,
        actor_id: me.id,
      })
      .catch((err) => console.error('Failed to update status:', err));
  };

  const addWorkLink = (taskId: string, userId: string, url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    let nextLinks: string[] = [];

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        let targetName = '';
        const nextAssignees = t.assignees.map((a) => {
          if (a.userId !== userId) return a;
          targetName = a.name;
          if (a.workLinks.includes(trimmed)) {
            nextLinks = a.workLinks;
            return a;
          }
          nextLinks = [...a.workLinks, trimmed];
          return {
            ...a,
            workLinks: nextLinks,
            updatedAt: todayDate(),
          };
        });
        if (targetName) {
          logActivity(
            'Added work link',
            `${targetName} attached a work link on "${t.title}"`,
            'Tasks',
          );
        }
        return { ...t, assignees: nextAssignees };
      }),
    );

    api
      .updateAssignee(taskId, userId, {
        work_links: nextLinks,
      })
      .catch((err) => console.error('Failed to save work link:', err));
  };

  const approveAssigneeTask = (taskId: string, assigneeId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        let targetName = '';
        const nextAssignees = t.assignees.map((a) => {
          if (a.userId !== assigneeId) return a;
          targetName = a.name;
          return { ...a, status: 'Done' as TaskStatus, updatedAt: todayDate() };
        });
        if (targetName) {
          logActivity(
            'Approved task',
            `${me.name} approved ${targetName}'s work on "${t.title}" (Done)`,
            'Tasks',
          );
          pushNotification(
            'Task approved',
            `${me.name} marked "${t.title}" as Done for ${targetName}.`,
          );
        }
        return { ...t, assignees: nextAssignees };
      }),
    );

    api
      .reviewTask(taskId, {
        decision: 'approve',
        person_id: assigneeId,
        reviewer_id: me.id,
        note: `Approved by ${me.name}`,
      })
      .catch((err) => console.error('Failed to approve task:', err));
  };

  const sendBackAssigneeTask = (
    taskId: string,
    assigneeId: string,
    commentBody: string,
  ): boolean => {
    const trimmed = commentBody.trim();
    if (!trimmed) return false;

    const targetTask = tasks.find((t) => t.id === taskId);
    const targetAssignee = targetTask?.assignees.find(
      (a) => a.userId === assigneeId,
    );

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          assignees: t.assignees.map((a) =>
            a.userId === assigneeId
              ? { ...a, status: 'In Progress' as TaskStatus, updatedAt: todayDate() }
              : a,
          ),
        };
      }),
    );

    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        taskId,
        authorName: me.name,
        authorRole: me.role,
        body: `[Sent back${targetAssignee ? ` for ${targetAssignee.name}` : ''}] ${trimmed}`,
        timestamp: nowStamp(),
      },
    ]);

    const taskTitle = targetTask?.title ?? taskId;
    const assigneeLabel = targetAssignee?.name ?? 'assignee';
    logActivity(
      'Sent back task',
      `${me.name} sent back "${taskTitle}" for ${assigneeLabel} to In Progress`,
      'Tasks',
    );
    pushNotification(
      'Task sent back for changes',
      `${me.name} sent back "${taskTitle}" for ${assigneeLabel}: "${trimmed.slice(0, 60)}${trimmed.length > 60 ? '…' : ''}"`,
    );

    api
      .reviewTask(taskId, {
        decision: 'send_back',
        person_id: assigneeId,
        reviewer_id: me.id,
        note: trimmed,
      })
      .catch((err) => console.error('Failed to send back task:', err));

    return true;
  };

  const addComment = (taskId: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        taskId,
        authorName: me.name,
        authorRole: me.role,
        body: trimmed,
        timestamp: nowStamp(),
      },
    ]);
    logActivity(
      'Added comment',
      `Commented on a task: "${trimmed.slice(0, 40)}${trimmed.length > 40 ? '…' : ''}"`,
      'Tasks',
    );

    api
      .addComment(taskId, {
        author_id: me.id,
        body: trimmed,
      })
      .catch((err) => console.error('Failed to save comment:', err));
  };

  // [SECTION 6: PEOPLE MANAGEMENT (SERVER-AUTHORITATIVE p<N> ID)]
  const addPerson: PortalContextValue['addPerson'] = async (input) => {
    const trimmedName = input.name.trim();
    const trimmedEmail = input.email.trim();

    try {
      const created = await api.createPerson({
        name: trimmedName,
        email: trimmedEmail,
        role: input.role,
        type: input.type,
        status: 'Active',
        department: input.department,
        reporting_to_id: input.reportingToId,
      });

      const row = (created && typeof created === 'object'
        ? created
        : {}) as Record<string, unknown>;

      const serverId = String(row.id ?? '');
      const person: Person = {
        id: serverId,
        name: String(row.name ?? trimmedName),
        title: input.title.trim() || String(row.role ?? input.role),
        role: toDisplayRole(String(row.role ?? input.role)),
        type: (row.type as PersonType) || input.type,
        department: (row.department as Department) || input.department,
        email: String(row.email ?? trimmedEmail),
        location: input.location.trim(),
        reportingToId:
          row.reporting_to_id != null
            ? String(row.reporting_to_id)
            : input.reportingToId,
        startDate: String(row.created_at ?? input.startDate).slice(0, 10),
        status: (row.status as PersonStatus) || 'Active',
        avatarColor: avatarPalette[people.length % avatarPalette.length],
      };

      setPeople((prev) => [...prev, person]);
      logActivity(
        'Added person',
        `Added ${person.name} (${person.id} · ${person.role}, ${person.type})`,
        'People',
      );
      pushNotification(
        'New team member added',
        `${person.name} joined ${person.department} as ${person.type}.`,
      );
      setApiError(null);
      return true;
    } catch (err) {
      console.error('Failed to create person:', err);
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unknown error while creating the person.',
      );
      return false;
    }
  };

  const updatePerson = (id: string, updates: Partial<Omit<Person, 'id'>>) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, ...updates };
        logActivity(
          'Updated person',
          `Updated profile for ${next.name} (${next.role}, ${next.type})`,
          'People',
        );
        return next;
      }),
    );

    api
      .updatePerson(id, {
        name: updates.name,
        role: updates.role,
        type: updates.type,
        status: updates.status,
        department: updates.department,
        ...(updates.reportingToId !== undefined
          ? { reporting_to_id: updates.reportingToId }
          : {}),
      })
      .catch((err) => console.error('Failed to update person:', err));
  };

  const togglePersonStatus = (id: string) => {
    let nextStatus: PersonStatus = 'Active';
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        nextStatus = p.status === 'Active' ? 'Deactivated' : 'Active';
        logActivity(
          nextStatus === 'Deactivated' ? 'Deactivated account' : 'Reactivated account',
          `Set ${p.name}'s account status to ${nextStatus}`,
          'Access',
        );
        return { ...p, status: nextStatus };
      }),
    );

    api.updatePerson(id, { status: nextStatus }).catch((err) =>
      console.error('Failed to toggle person status:', err),
    );
  };

  const deletePerson = async (id: string): Promise<boolean> => {
    if (role !== 'Admin') return false;
    const target = people.find((p) => p.id === id);
    if (!target) return false;

    setPeople((prev) => prev.filter((p) => p.id !== id));
    logActivity(
      'Deleted person',
      `Removed ${target.name} (${target.id} · ${target.role})`,
      'Access',
    );

    try {
      await api.deletePerson(id);
      return true;
    } catch (err) {
      console.error('Failed to delete person:', err);
      return false;
    }
  };

  // [SECTION 7: MEMOIZED VALUE & HOOK EXPORT]
  const value = useMemo(
    () => ({
      role,
      me,
      people,
      tasks,
      comments,
      activityLog,
      notifications: visibleNotifications,
      apiError,
      addTask,
      deleteTask,
      updateAssigneeStatus,
      addWorkLink,
      approveAssigneeTask,
      sendBackAssigneeTask,
      addComment,
      addPerson,
      updatePerson,
      togglePersonStatus,
      deletePerson,
      markNotificationRead,
      markAllNotificationsRead,
      unreadCount,
      logout,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      role,
      me,
      people,
      tasks,
      comments,
      activityLog,
      visibleNotifications,
      apiError,
      unreadCount,
      onLogout,
    ],
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}

export { avatarPalette };