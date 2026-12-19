INSERT OR IGNORE INTO people (id, name, email, role, type, status, department) VALUES
  ('p1', 'SAI SUDARSHAN', 'saisudarshan@nexvora.in', 'Admin', 'Employee', 'Active', 'Leadership'),
  ('p2', 'CHANDANA HR', 'chandana@nexvora.in', 'HR', 'Employee', 'Active', 'People Ops'),
  ('p3', 'Rohan Sharma', 'rohan@nexvora.in', 'Employee', 'Employee', 'Active', 'Engineering'),
  ('p4', 'Ananya Rao', 'ananya@nexvora.in', 'Intern', 'Intern', 'Active', 'Design'),
  ('p5', 'Karthik Bhat', 'karthik@nexvora.in', 'Intern', 'Intern', 'Active', 'Engineering');

INSERT OR IGNORE INTO tasks (id, title, description, priority, due_date, reference_links, created_by) VALUES
  ('t1', 'Revamp Onboarding Checklist', 'Update the onboarding steps for new interns joining next month.', 'High', '2026-12-22', '["https://nexvora.in/docs/onboarding"]', 'p2'),
  ('t2', 'Build D1 Task API', 'Connect the HR portal frontend to the Cloudflare D1 Worker endpoints.', 'Urgent', '2026-12-20', '["https://developers.cloudflare.com/d1/"]', 'p1');

INSERT OR IGNORE INTO task_assignees (id, task_id, person_id, status, work_links, progress_note) VALUES
  ('ta1', 't1', 'p4', 'In Review', '["https://figma.com/file/onboarding-v2"]', 'Updated slides and checklist ready for HR review.'),
  ('ta2', 't1', 'p3', 'In Progress', '[]', 'Reviewing technical setup section.'),
  ('ta3', 't2', 'p3', 'In Progress', '[]', 'Schema executed locally, adding CRUD routes.'),
  ('ta4', 't2', 'p5', 'To Do', '[]', 'Waiting on API contract to start testing.');

INSERT OR IGNORE INTO comments (id, task_id, assignee_id, author_id, body, kind) VALUES
  ('c1', 't1', 'ta1', 'p4', 'Submitted the updated onboarding checklist for review.', 'comment');

INSERT OR IGNORE INTO activity_log (id, task_id, actor_id, action, detail) VALUES
  ('a1', 't1', 'p2', 'task_created', 'Created task Revamp Onboarding Checklist'),
  ('a2', 't1', 'p4', 'status_changed', 'Moved status from In Progress to In Review');

INSERT OR IGNORE INTO notifications (id, recipient_id, title, body, task_id, is_read) VALUES
  ('n1', 'p2', 'Ready for Review', 'Ananya Rao submitted Revamp Onboarding Checklist for review.', 't1', 0);