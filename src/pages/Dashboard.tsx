import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Eye,
  Flame,
  Users,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import {
  getOverallTaskStatus,
  isOverdue,
  priorityStyles,
  taskStatusStyles,
  type Task,
  type TaskStatus,
} from '@/data/mockData';
import { Badge, Card, SectionHeader } from '@/components/ui';

function dueLabel(t: Task): string {
  return new Date(t.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function TaskRowLink({
  task,
  displayStatus,
  assigneeLabel,
}: {
  task: Task;
  displayStatus?: TaskStatus;
  assigneeLabel?: string;
}) {
  const status = displayStatus ?? getOverallTaskStatus(task);
  const names =
    assigneeLabel ??
    (task.assignees.length > 0
      ? task.assignees.map((a) => a.name).join(', ')
      : 'Unassigned');

  return (
    <Link
      to={`/tasks/${task.id}`}
      className="block rounded-lg border border-slate-100 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-slate-900">{task.title}</p>
          <p className="mt-0.5 text-sm text-slate-500">
            {names} · {task.department}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge className={taskStatusStyles[status]}>{status}</Badge>
          <Badge className={priorityStyles[task.priority]}>{task.priority}</Badge>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
        <CalendarDays className="h-3.5 w-3.5" />
        Due {dueLabel(task)}
        {isOverdue(task) && status !== 'Done' && (
          <span className="ml-1 inline-flex items-center gap-1 font-medium text-rose-600">
            <AlertTriangle className="h-3.5 w-3.5" /> Overdue
          </span>
        )}
      </p>
    </Link>
  );
}

export default function Dashboard() {
  const { me, role, people, tasks } = usePortal();
  const isManager = role === 'Admin' || role === 'HR';

  if (!isManager) {
    const mine = tasks
      .map((t) => ({
        task: t,
        assignment: t.assignees.find((a) => a.userId === me.id),
      }))
      .filter((item): item is { task: Task; assignment: NonNullable<typeof item.assignment> } =>
        Boolean(item.assignment),
      )
      .sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate));

    const openCount = mine.filter((m) => m.assignment.status !== 'Done').length;

    return (
      <div className="space-y-6">
        <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-6 text-white shadow-sm sm:px-8">
          <p className="text-sm font-medium text-indigo-200">
            Welcome back, {me.name.split(' ')[0]}
          </p>
          <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
            {me.title} · {me.department}
          </h2>
          <p className="mt-1 text-sm text-indigo-100">
            You have {openCount} open task{openCount === 1 ? '' : 's'}, sorted by due date.
          </p>
        </div>

        <section>
          <SectionHeader
            title="My tasks by due date"
            description="Earliest deadline first"
            action={
              <Link
                to="/my-tasks"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowUpRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="space-y-3">
            {mine.length === 0 && (
              <Card className="p-6 text-sm text-slate-500">
                Nothing assigned to you right now — enjoy the quiet.
              </Card>
            )}
            {mine.map(({ task, assignment }) => (
              <TaskRowLink
                key={task.id}
                task={task}
                displayStatus={assignment.status}
                assigneeLabel={`Assigned to you`}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  const open = tasks.filter((t) => getOverallTaskStatus(t) !== 'Done');
  const overdue = tasks.filter((t) => isOverdue(t));
  const inReview = tasks.filter((t) =>
    t.assignees.some((a) => a.status === 'In Review'),
  );
  const activePeople = people.filter((p) => p.status === 'Active');

  const workload = activePeople
    .map((p) => {
      const myOpen = open.filter((t) =>
        t.assignees.some((a) => a.userId === p.id && a.status !== 'Done'),
      );
      const myOverdue = overdue.filter((t) =>
        t.assignees.some((a) => a.userId === p.id && a.status !== 'Done'),
      );
      return {
        person: p,
        open: myOpen.length,
        overdue: myOverdue.length,
      };
    })
    .filter((w) => w.open > 0 || w.overdue > 0)
    .sort((a, b) => b.overdue - a.overdue || b.open - a.open);

  const maxLoad = Math.max(1, ...workload.map((w) => w.open));
  const dueSoon = [...open].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4);

  const stats = [
    {
      label: 'Open tasks',
      value: open.length,
      icon: ClipboardList,
      tint: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Overdue',
      value: overdue.length,
      icon: AlertTriangle,
      tint: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'In review',
      value: inReview.length,
      icon: Eye,
      tint: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Active team',
      value: activePeople.length,
      icon: Users,
      tint: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-6 text-white shadow-sm sm:px-8">
        <p className="text-sm font-medium text-indigo-200">
          {role} overview · {me.name.split(' ')[0]}
        </p>
        <h2 className="mt-1 text-xl font-semibold sm:text-2xl">Company task health</h2>
        <p className="mt-1 text-sm text-indigo-100">
          {overdue.length > 0
            ? `${overdue.length} task${overdue.length === 1 ? ' needs' : 's need'} attention — overdue items are highlighted below.`
            : 'Everything is on track. No overdue tasks right now.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center gap-4">
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tint}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-semibold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <section>
        <SectionHeader
          title="Workload by person"
          description="Open tasks per active team member"
        />
        <Card className="divide-y divide-slate-100">
          {workload.map(({ person, open: n, overdue: o }) => (
            <div key={person.id} className="flex items-center gap-4 px-5 py-3.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${person.avatarColor}`}
              >
                {person.name
                  .split(' ')
                  .map((x) => x[0])
                  .join('')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {person.name}
                    {o > 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                        <Flame className="h-3.5 w-3.5" />
                        {o} overdue
                      </span>
                    )}
                  </p>
                  <p className="shrink-0 text-sm font-semibold text-slate-700">{n}</p>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${o > 0 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                    style={{ width: `${Math.max(8, (n / maxLoad) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
          {workload.length === 0 && (
            <p className="px-5 py-6 text-sm text-slate-500">No open tasks across the company.</p>
          )}
        </Card>
      </section>

      <section>
        <SectionHeader
          title="Upcoming deadlines"
          description="Soonest first, across all teams"
          action={
            <Link
              to="/all-tasks"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all tasks <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {dueSoon.map((t) => (
            <TaskRowLink key={t.id} task={t} />
          ))}
        </div>
      </section>
    </div>
  );
}