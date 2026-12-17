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

export type PersonType = 'Employee' | 'Intern';

export type PersonStatus = 'Active' | 'Deactivated';

export interface Person {
  id: string;
  name: string;
  title: string;
  role: Role;
  type: PersonType;
  department: Department;
  email: string;
  location: string;
  reportingToId: string | null;
  startDate: string;
  status: PersonStatus;
  avatarColor: string;
}

export interface TaskAssignee {
  userId: string;
  name: string;
  status: TaskStatus;
  workLinks: string[];
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  department: Department;
  priority: Priority;
  dueDate: string;
  referenceLinks: string[];
  assignees: TaskAssignee[];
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

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read?: boolean;
}

export const roles: Role[] = ['Admin', 'HR', 'Employee', 'Intern'];

export const personTypes: PersonType[] = ['Employee', 'Intern'];

export const people: Person[] = [
  {
    id: 'p-001',
    name: 'Amara Okafor',
    title: 'Chief Operating Officer',
    role: 'Admin',
    type: 'Employee',
    department: 'People Ops',
    email: 'amara.okafor@nexvora.com',
    location: 'Bengaluru, IN',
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
    type: 'Employee',
    department: 'People Ops',
    email: 'daniel.reyes@nexvora.com',
    location: 'Bengaluru, IN',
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
    type: 'Employee',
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
    type: 'Employee',
    department: 'Design',
    email: 'marcus.chen@nexvora.com',
    location: 'Remote — Singapore',
    reportingToId: 'p-001',
    startDate: '2023-04-10',
    status: 'Active',
    avatarColor: 'bg-rose-600',
  },
  {
    id: 'p-005',
    name: 'Sofia Andersson',
    title: 'Operations Analyst',
    role: 'Employee',
    type: 'Employee',
    department: 'Finance',
    email: 'sofia.andersson@nexvora.com',
    location: 'Remote — Sweden',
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
    type: 'Employee',
    department: 'Marketing',
    email: 'liam.gallagher@nexvora.com',
    location: 'Remote — Ireland',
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
    type: 'Employee',
    department: 'Sales',
    email: 'nia.brooks@nexvora.com',
    location: 'Remote — US',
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
    type: 'Intern',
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
    type: 'Intern',
    department: 'People Ops',
    email: 'grace.liu@nexvora.com',
    location: 'Remote — Canada',
    reportingToId: 'p-002',
    startDate: '2026-10-12',
    status: 'Active',
    avatarColor: 'bg-fuchsia-600',
  },
  {
    id: 'p-010',
    name: 'Arjun Nair',
    title: 'Former Design Intern',
    role: 'Intern',
    type: 'Intern',
    department: 'Design',
    email: 'arjun.nair@nexvora.com',
    location: 'Bengaluru, IN',
    reportingToId: 'p-004',
    startDate: '2026-05-01',
    status: 'Deactivated',
    avatarColor: 'bg-slate-500',
  },
];

export const tasks: Task[] = [
  {
    id: 't-001',
    title: 'Finalize Q1 onboarding checklist',
    description:
      'Review and update the new-hire onboarding checklist for all departments before the January intake.',
    department: 'People Ops',
    priority: 'High',
    dueDate: '2026-12-22',
    referenceLinks: ['https://docs.google.com/document/d/example-q1-checklist'],
    assignees: [
      {
        userId: 'p-002',
        name: 'Daniel Reyes',
        status: 'In Progress',
        workLinks: [],
        updatedAt: '2026-12-15',
      },
      {
        userId: 'p-009',
        name: 'Grace Liu',
        status: 'To Do',
        workLinks: [],
        updatedAt: '2026-12-14',
      },
    ],
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-08',
  },
  {
    id: 't-002',
    title: 'Migrate legacy auth flow docs',
    description:
      'Update the internal wiki with the new Cloudflare Access authentication flow diagrams and setup notes.',
    department: 'Engineering',
    priority: 'Medium',
    dueDate: '2026-12-11',
    referenceLinks: ['https://github.com/nexvora/internal-docs'],
    assignees: [
      {
        userId: 'p-003',
        name: 'Priya Sharma',
        status: 'In Review',
        workLinks: ['https://github.com/nexvora/internal-docs/pull/42'],
        updatedAt: '2026-12-17',
      },
    ],
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-02',
  },
  {
    id: 't-003',
    title: 'Design refresh: internal portal UI',
    description:
      'Deliver revised layout spacing and mobile drawer designs aligned to Nexvora brand guidelines.',
    department: 'Design',
    priority: 'Medium',
    dueDate: '2027-01-08',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-004',
        name: 'Marcus Chen',
        status: 'To Do',
        workLinks: [],
        updatedAt: '2026-12-10',
      },
    ],
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-10',
  },
  {
    id: 't-004',
    title: 'Compile Q4 vendor tool audit',
    description:
      'List all active SaaS tools across departments and verify seat counts stay within free-tier quotas.',
    department: 'Finance',
    priority: 'Urgent',
    dueDate: '2026-12-16',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-005',
        name: 'Sofia Andersson',
        status: 'In Progress',
        workLinks: ['https://docs.google.com/spreadsheets/d/example-audit'],
        updatedAt: '2026-12-16',
      },
    ],
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-05',
  },
  {
    id: 't-005',
    title: 'Draft holiday campaign brief',
    description:
      'Write the creative brief for the year-end customer appreciation campaign across email and social.',
    department: 'Marketing',
    priority: 'Low',
    dueDate: '2026-12-12',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-006',
        name: 'Liam Gallagher',
        status: 'Done',
        workLinks: ['https://docs.google.com/document/d/example-brief'],
        updatedAt: '2026-12-11',
      },
    ],
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-01',
  },
  {
    id: 't-006',
    title: 'Q4 pipeline hygiene review',
    description:
      'Audit open opportunities in the CRM, close stale entries, and confirm next steps on top deals.',
    department: 'Sales',
    priority: 'High',
    dueDate: '2026-12-24',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-007',
        name: 'Nia Brooks',
        status: 'In Progress',
        workLinks: [],
        updatedAt: '2026-12-15',
      },
    ],
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-09',
  },
  {
    id: 't-007',
    title: 'Set up local dev environment',
    description:
      'Complete the setup guide for new engineering interns: repo access, tooling, and first ticket.',
    department: 'Engineering',
    priority: 'Medium',
    dueDate: '2026-12-20',
    referenceLinks: ['https://github.com/nexvora/hr-portal'],
    assignees: [
      {
        userId: 'p-008',
        name: 'Omar Haddad',
        status: 'In Progress',
        workLinks: [],
        updatedAt: '2026-12-16',
      },
      {
        userId: 'p-003',
        name: 'Priya Sharma',
        status: 'Done',
        workLinks: [],
        updatedAt: '2026-12-14',
      },
    ],
    createdBy: 'Priya Sharma',
    createdAt: '2026-12-07',
  },
  {
    id: 't-008',
    title: 'Shadow two HR intake calls',
    description:
      'Sit in on the scheduled candidate intake calls and write up a short observations summary.',
    department: 'People Ops',
    priority: 'Low',
    dueDate: '2026-12-29',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-009',
        name: 'Grace Liu',
        status: 'To Do',
        workLinks: [],
        updatedAt: '2026-12-12',
      },
    ],
    createdBy: 'Daniel Reyes',
    createdAt: '2026-12-12',
  },
  {
    id: 't-009',
    title: 'Publish updated remote work policy',
    description:
      'Publish the revised remote work policy and notify all active staff via the portal.',
    department: 'People Ops',
    priority: 'High',
    dueDate: '2026-12-23',
    referenceLinks: [],
    assignees: [
      {
        userId: 'p-002',
        name: 'Daniel Reyes',
        status: 'To Do',
        workLinks: [],
        updatedAt: '2026-12-11',
      },
    ],
    createdBy: 'Amara Okafor',
    createdAt: '2026-12-11',
  },
  {
    id: 't-010',
    title: 'Accessibility audit: internal portal',
    description:
      'Run keyboard-only and contrast checks across the portal and log issues for the design team.',
    department: 'Engineering',
    priority: 'Medium',
    dueDate: '2027-01-15',
    referenceLinks: ['https://hr.wearenexvora.in'],
    assignees: [
      {
        userId: 'p-003',
        name: 'Priya Sharma',
        status: 'To Do',
        workLinks: [],
        updatedAt: '2026-12-13',
      },
    ],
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
    body: 'Two tools are near their free-tier limits. Details added in the linked sheet.',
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
    actor: 'Priya Sharma',
    action: 'Submitted for review',
    detail: 'Moved "Migrate legacy auth flow docs" to In Review',
    timestamp: '2026-12-17 14:42',
    category: 'Tasks',
  },
  {
    id: 'a-002',
    actor: 'Amara Okafor',
    action: 'Role changed',
    detail: 'Changed portal role for Grace Liu from Employee to Intern',
    timestamp: '2026-12-16 17:55',
    category: 'Access',
  },
  {
    id: 'a-003',
    actor: 'System',
    action: 'Backup completed',
    detail: 'Weekly automated D1 export completed successfully',
    timestamp: '2026-12-16 03:00',
    category: 'System',
  },
  {
    id: 'a-004',
    actor: 'Daniel Reyes',
    action: 'Created task',
    detail: 'Assigned "Shadow two HR intake calls" to Grace Liu',
    timestamp: '2026-12-15 10:27',
    category: 'Tasks',
  },
  {
    id: 'a-005',
    actor: 'Amara Okafor',
    action: 'Deactivated account',
    detail: 'Deactivated portal access for Arjun Nair (departed intern)',
    timestamp: '2026-12-14 16:31',
    category: 'Access',
  },
];

export const notifications: NotificationItem[] = [
  {
    id: 'n-001',
    title: 'Task ready for review',
    body: 'Priya Sharma submitted "Migrate legacy auth flow docs" for review.',
    time: '2h ago',
  },
  {
    id: 'n-002',
    title: 'Assigned to new task',
    body: 'Grace Liu was added to "Finalize Q1 onboarding checklist".',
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

export const personStatusStyles: Record<PersonStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Deactivated: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const personTypeStyles: Record<PersonType, string> = {
  Employee: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Intern: 'bg-amber-50 text-amber-700 ring-amber-200',
};

export function getOverallTaskStatus(task: Task): TaskStatus {
  if (task.assignees.length === 0) return 'To Do';
  if (task.assignees.every((a) => a.status === 'Done')) return 'Done';
  if (task.assignees.some((a) => a.status === 'In Review')) return 'In Review';
  if (task.assignees.some((a) => a.status === 'In Progress')) return 'In Progress';
  return 'To Do';
}

export function isOverdue(task: Task, today = '2026-12-17'): boolean {
  return getOverallTaskStatus(task) !== 'Done' && task.dueDate < today;
}