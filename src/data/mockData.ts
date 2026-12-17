export type Role = 'Admin' | 'HR' | 'Employee' | 'Intern';

export type TaskStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type Department =
  | 'Engineering'
  | 'People Ops'
  | 'Finance'
  | 'Marketing'
  | 'Sales'
  | 'Design';

export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';

export interface Person {
  id: string;
  name: string;
  title: string;
  role: Role;
  type: EmploymentType;
  department: Department;
  email: string;
  location: string;
  reportingToId: string | null;
  startDate: string;
  status: 'Active' | 'Onboarding' | 'On Leave';
  avatarColor: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  department: Department;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  createdBy: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorName: string;
  authorRole: Role;
  body: string;
  timestamp: string;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  detail: string;
  timestamp: string;
  category: 'People' | 'Tasks' | 'System' | 'Access';
}

export const roles: Role[] = ['Admin', 'HR', 'Employee', 'Intern'];

export const people: Person[] = [
  {
    id: 'p-001',
    name: 'Amara Okafor',
    title: 'Chief Operating Officer',
    role: 'Admin',
    type: 'Full-time',
    department: 'People Ops',
    email: 'amara.okafor@nexvora.com',
    location: 'New York, NY',
    reportingToId: null,
    startDate: '2021-03-15',
    status: 'Active',
    avatarColor: 'bg-indigo-600',
  },
  {
    id: 'p-002',
    name: 'Daniel Reyes',
    title: 'HR Business Partner',
    role: 'HR',
    type: 'Full-time',
    department: 'People Ops',
    email: 'daniel.reyes@nexvora.com',
    location: 'Austin, TX',
    reportingToId: 'p-001',
    startDate: '2022-06-02',
    status: 'Active',
    avatarColor: 'bg-sky-600',
  },
  {
    id: 'p-003',
    name: 'Priya Sharma',
    title: 'Senior Software Engineer',
    role: 'Employee',
    type: 'Full-time',
    department: 'Engineering',
    email: 'priya.sharma@nexvora.com',
    location: 'Remote — India',
    reportingToId: 'p-001',
    startDate: '2022-01-24',
    status: 'Active',
    avatarColor: 'bg-emerald-600',
  },
  {
    id: 'p-004',
    name: 'Marcus Chen',
    title: 'Product Designer',
    role: 'Employee',
    type: 'Full-time',
    department: 'Design',
    email: 'marcus.chen@nexvora.com',
    location: 'San Francisco, CA',
    reportingToId: 'p-001',
    startDate: '2023-04-10',
    status: 'On Leave',
    avatarColor: 'bg-rose-600',
  },
  {
    id: 'p-005',
    name: 'Sofia Andersson',
    title: 'Financial Analyst',
    role: 'Employee',
    type: 'Full-time',
    department: 'Finance',
    email: 'sofia.andersson@nexvora.com',
    location: 'Stockholm, SE',
    reportingToId: 'p-001',
    startDate: '2023-09-18',
    status: 'Active',
    avatarColor: 'bg-amber-600',
  },
  {
    id: 'p-006',
    name: 'Liam Gallagher',
    title: 'Marketing Specialist',
    role: 'Employee',
    type: 'Part-time',
    department: 'Marketing',
    email: 'liam.gallagher@nexvora.com',
    location: 'Dublin, IE',
    reportingToId: 'p-001',
    startDate: '2024-02-05',
    status: 'Active',
    avatarColor: 'bg-teal-600',
  },
  {
    id: 'p-007',
    name: 'Nia Brooks',
    title: 'Account Executive',
    role: 'Employee',
    type: 'Full-time',
    department: 'Sales',
    email: 'nia.brooks@nexvora.com',
    location: 'Chicago, IL',
    reportingToId: 'p-001',
    startDate: '2023-11-27',
    status: 'Active',
    avatarColor: 'bg-violet-600',
  },
  {
    id: 'p-008',
    name: 'Omar Haddad',
    title: 'Engineering Intern',
    role: 'Intern',
    type: 'Internship',
    department: 'Engineering',
    email: 'omar.haddad@nexvora.com',
    location: 'Remote — Egypt',
    reportingToId: 'p-003',
    startDate: '2026-09-01',
    status: 'Active',
    avatarColor: 'bg-cyan-600',
  },
  {
    id: 'p-009',
    name: 'Grace Liu',
    title: 'People Ops Intern',
    role: 'Intern',
    type: 'Internship',
    department: 'People Ops',
    email: 'grace.liu@nexvora.com',
    location: 'Toronto, CA',
    reportingToId: 'p-002',
    startDate: '2026-10-12',
    status: 'Onboarding',
    avatarColor: 'bg-fuchsia-600',
  },
];

export const tasks: Task[] = [
  {
    id: 't-001',
    title: 'Finalize Q1 onboarding checklist',
    description:
      'Review and update the new-hire onboarding checklist for all departments before the January intake.',
    assigneeId: 'p-002',
    assigneeName: 'Daniel Reyes',
    department: 'People Ops',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-22',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-08',
  },
  {
    id: 't-002',
    title: 'Migrate legacy auth flow docs',
    description:
      'Update the internal wiki with the new authentication flow diagrams and deprecation notes.',
    assigneeId: 'p-003',
    assigneeName: 'Priya Sharma',
    department: 'Engineering',
    status: 'In Review',
    priority: 'Medium',
    dueDate: '2026-12-11',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-02',
  },
  {
    id: 't-003',
    title: 'Design refresh: benefits microsite',
    description:
      'Deliver revised hero and pricing sections for the 2027 benefits microsite, aligned to brand guidelines.',
    assigneeId: 'p-004',
    assigneeName: 'Marcus Chen',
    department: 'Design',
    status: 'To Do',
    priority: 'Medium',
    dueDate: '2027-01-08',
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-10',
  },
  {
    id: 't-004',
    title: 'Compile 2026 payroll reconciliation',
    description:
      'Reconcile December payroll totals against budget projections and flag variances above 5%.',
    assigneeId: 'p-005',
    assigneeName: 'Sofia Andersson',
    department: 'Finance',
    status: 'In Progress',
    priority: 'Urgent',
    dueDate: '2026-12-16',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-05',
  },
  {
    id: 't-005',
    title: 'Draft holiday campaign brief',
    description:
      'Write the creative brief for the year-end customer appreciation campaign across email and social.',
    assigneeId: 'p-006',
    assigneeName: 'Liam Gallagher',
    department: 'Marketing',
    status: 'Done',
    priority: 'Low',
    dueDate: '2026-12-12',
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-01',
  },
  {
    id: 't-006',
    title: 'Q4 pipeline hygiene review',
    description:
      'Audit open opportunities in the CRM, close stale entries, and confirm next steps on top deals.',
    assigneeId: 'p-007',
    assigneeName: 'Nia Brooks',
    department: 'Sales',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-24',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-09',
  },
  {
    id: 't-007',
    title: 'Set up local dev environment',
    description:
      'Complete the onboarding guide for new engineering interns: repo access, tooling, and first ticket.',
    assigneeId: 'p-008',
    assigneeName: 'Omar Haddad',
    department: 'Engineering',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: '2026-12-20',
    createdBy: 'Priya Sharma',
    createdAt: '2026-12-07',
  },
  {
    id: 't-008',
    title: 'Shadow two HR intake calls',
    description:
      'Sit in on the scheduled candidate intake calls and write up a short observations summary.',
    assigneeId: 'p-009',
    assigneeName: 'Grace Liu',
    department: 'People Ops',
    status: 'To Do',
    priority: 'Low',
    dueDate: '2026-12-29',
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-12',
  },
  {
    id: 't-009',
    title: 'Publish updated remote work policy',
    description:
      'Legal review is complete. Publish the revised remote work policy and notify all staff by email.',
    assigneeId: 'p-002',
    assigneeName: 'Daniel Reyes',
    department: 'People Ops',
    status: 'To Do',
    priority: 'High',
    dueDate: '2026-12-23',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-11',
  },
  {
    id: 't-010',
    title: 'Accessibility audit: internal portal',
    description:
      'Run keyboard-only and contrast checks across the portal and log issues for the design team.',
    assigneeId: 'p-003',
    assigneeName: 'Priya Sharma',
    department: 'Engineering',
    status: 'To Do',
    priority: 'Medium',
    dueDate: '2027-01-15',
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-13',
  },
];

export const comments: Comment[] = [
  {
    id: 'c-001',
    taskId: 't-001',
    authorName: 'Amara Okafor',
    authorRole: 'Admin',
    body: 'Please make sure the checklist covers the new equipment request step before January.',
    timestamp: '2026-12-14 09:20',
  },
  {
    id: 'c-002',
    taskId: 't-001',
    authorName: 'Daniel Reyes',
    authorRole: 'HR',
    body: 'On it — drafting the equipment section now and will circulate by Thursday.',
    timestamp: '2026-12-14 11:05',
  },
  {
    id: 'c-003',
    taskId: 't-004',
    authorName: 'Sofia Andersson',
    authorRole: 'Employee',
    body: 'Two variances flagged so far, both in contractor billing. Details in the shared sheet.',
    timestamp: '2026-12-15 15:42',
  },
  {
    id: 'c-004',
    taskId: 't-007',
    authorName: 'Omar Haddad',
    authorRole: 'Intern',
    body: 'Repo access works. Stuck on the database step — could use 15 minutes tomorrow.',
    timestamp: '2026-12-16 10:18',
  },
  {
    id: 'c-005',
    taskId: 't-007',
    authorName: 'Priya Sharma',
    authorRole: 'Employee',
    body: 'Sure, let’s do 11am. I’ll share a screen and walk through the setup.',
    timestamp: '2026-12-16 12:00',
  },
];

export const activityLog: ActivityEntry[] = [
  {
    id: 'a-001',
    actor: 'Daniel Reyes',
    action: 'Updated task status',
    detail: 'Moved "Migrate legacy auth flow docs" to In Review',
    timestamp: '2026-12-17 14:42',
    category: 'Tasks',
  },
  {
    id: 'a-002',
    actor: 'Amara Okafor',
    action: 'Approved leave request',
    detail: 'Approved annual leave for Marcus Chen (Dec 23 – Jan 5)',
    timestamp: '2026-12-17 13:08',
    category: 'People',
  },
  {
    id: 'a-003',
    actor: 'Amara Okafor',
    action: 'Role changed',
    detail: 'Changed portal role for Grace Liu from Employee to Intern',
    timestamp: '2026-12-16 17:55',
    category: 'Access',
  },
  {
    id: 'a-004',
    actor: 'System',
    action: 'Backup completed',
    detail: 'Nightly automated backup finished successfully (2.4 GB)',
    timestamp: '2026-12-16 03:00',
    category: 'System',
  },
  {
    id: 'a-005',
    actor: 'Daniel Reyes',
    action: 'Created task',
    detail: 'Assigned "Shadow two HR intake calls" to Grace Liu',
    timestamp: '2026-12-15 10:27',
    category: 'Tasks',
  },
  {
    id: 'a-006',
    actor: 'Amara Okafor',
    action: 'Deactivated account',
    detail: 'Deactivated portal access for a departed contractor',
    timestamp: '2026-12-14 16:31',
    category: 'Access',
  },
];

export const notifications = [
  {
    id: 'n-001',
    title: 'Payroll reconciliation due tomorrow',
    body: 'Sofia Andersson’s Q4 reconciliation is due 2026-12-18.',
    time: '2h ago',
  },
  {
    id: 'n-002',
    title: 'New intern onboarding started',
    body: 'Grace Liu began onboarding today. Checklist is 30% complete.',
    time: '5h ago',
  },
  {
    id: 'n-003',
    title: '3 tasks are approaching due dates',
    body: 'Two high-priority tasks fall due within the next 7 days.',
    time: '1d ago',
  },
];

export const taskStatusStyles: Record<TaskStatus, string> = {
  'To Do': 'bg-slate-100 text-slate-700 ring-slate-200',
  'In Progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  'In Review': 'bg-amber-50 text-amber-700 ring-amber-200',
  Done: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export const priorityStyles: Record<Priority, string> = {
  Low: 'bg-slate-100 text-slate-600 ring-slate-200',
  Medium: 'bg-sky-50 text-sky-700 ring-sky-200',
  High: 'bg-orange-50 text-orange-700 ring-orange-200',
  Urgent: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const personStatusStyles: Record<Person['status'], string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Onboarding: 'bg-sky-50 text-sky-700 ring-sky-200',
  'On Leave': 'bg-amber-50 text-amber-700 ring-amber-200',
};

export const employmentTypeStyles: Record<EmploymentType, string> = {
  'Full-time': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'Part-time': 'bg-teal-50 text-teal-700 ring-teal-200',
  Contract: 'bg-violet-50 text-violet-700 ring-violet-200',
  Internship: 'bg-amber-50 text-amber-700 ring-amber-200',
};

export function isOverdue(task: Task, today = '2026-12-17'): boolean {
  return task.status !== 'Done' && task.dueDate < today;
}
