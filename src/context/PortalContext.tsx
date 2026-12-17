import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import {
  activityLog as seedActivity,
  comments as seedComments,
  notifications,
  people as seedPeople,
  roles,
  tasks as seedTasks,
  type ActivityEntry,
  type Comment,
  type Department,
  type Person,
  type Priority,
  type Role,
  type Task,
  type TaskStatus,
} from '@/data/mockData';

interface PortalContextValue {
  role: Role;
  setRole: (role: Role) => void;
  me: Person;
  people: Person[];
  tasks: Task[];
  comments: Comment[];
  activityLog: ActivityEntry[];
  addTask: (input: {
    title: string;
    description: string;
    assigneeId: string;
    department: Department;
    priority: Priority;
    dueDate: string;
  }) => Task;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  addComment: (taskId: string, body: string) => void;
  unreadCount: number;
  roleSelector: ReactNode;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const roleToUserId: Record<Role, string> = {
  Admin: 'p-001',
  HR: 'p-002',
  Employee: 'p-003',
  Intern: 'p-008',
};

const avatarPalette = [
  'bg-indigo-600',
  'bg-sky-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-teal-600',
];

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('Admin');
  const [people] = useState<Person[]>(seedPeople);
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [comments, setComments] = useState<Comment[]>(seedComments);
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>(seedActivity);

  const me = people.find((p) => p.id === roleToUserId[role]) ?? people[0];

  const logActivity = (action: string, detail: string, category: ActivityEntry['category']) => {
    setActivityLog((prev) => [
      {
        id: `a-${Date.now()}`,
        actor: me.name,
        action,
        detail,
        timestamp: nowStamp(),
        category,
      },
      ...prev,
    ]);
  };

  const addTask: PortalContextValue['addTask'] = (input) => {
    const assignee = people.find((p) => p.id === input.assigneeId);
    const task: Task = {
      id: `t-${Date.now()}`,
      title: input.title,
      description: input.description,
      assigneeId: input.assigneeId,
      assigneeName: assignee?.name ?? 'Unassigned',
      department: input.department,
      status: 'To Do',
      priority: input.priority,
      dueDate: input.dueDate,
      createdBy: me.name,
      createdAt: nowStamp().slice(0, 10),
    };
    setTasks((prev) => [task, ...prev]);
    logActivity('Created task', `Assigned "${task.title}" to ${task.assigneeName}`, 'Tasks');
    return task;
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        logActivity('Updated task status', `Moved "${t.title}" to ${status}`, 'Tasks');
        return { ...t, status };
      }),
    );
  };

  const addComment = (taskId: string, body: string) => {
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        taskId,
        authorName: me.name,
        authorRole: me.role,
        body,
        timestamp: nowStamp(),
      },
    ]);
    logActivity('Added comment', `Commented on a task: "${body.slice(0, 40)}${body.length > 40 ? '…' : ''}"`, 'Tasks');
  };

  const roleSelector = (
    <label className="relative block">
      <span className="sr-only">Demo role</span>
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as Role)}
        className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-8 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      >
        {roles.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <ShieldCheck className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </label>
  );

  const value = useMemo(
    () => ({
      role,
      setRole,
      me,
      people,
      tasks,
      comments,
      activityLog,
      addTask,
      updateTaskStatus,
      addComment,
      unreadCount: notifications.length,
      roleSelector,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, me, people, tasks, comments, activityLog, roleSelector],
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
