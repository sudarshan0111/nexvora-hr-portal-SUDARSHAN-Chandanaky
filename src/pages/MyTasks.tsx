import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import {
  isOverdue,
  priorityStyles,
  taskStatusStyles,
  type Task,
} from '@/data/mockData';
import { Badge, Card, PlaceholderNote, SectionHeader } from '@/components/ui';

export default function MyTasks() {
  const { me, tasks } = usePortal();

  const mine = tasks
    .map((task) => ({
      task,
      assignment: task.assignees.find((a) => a.userId === me.id),
    }))
    .filter(
      (
        item,
      ): item is { task: Task; assignment: NonNullable<typeof item.assignment> } =>
        Boolean(item.assignment),
    )
    .sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate));

  const done = mine.filter((m) => m.assignment.status === 'Done').length;
  const inProgress = mine.filter((m) => m.assignment.status === 'In Progress').length;
  const overdue = mine.filter(
    (m) => m.assignment.status !== 'Done' && isOverdue(m.task),
  ).length;

  const summary = [
    {
      label: 'Assigned to me',
      value: mine.length,
      icon: ListTodo,
      tint: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'In progress',
      value: inProgress,
      icon: Clock,
      tint: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Overdue',
      value: overdue,
      icon: CalendarDays,
      tint: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Completed',
      value: done,
      icon: CheckCircle2,
      tint: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summary.map(({ label, value, icon: Icon, tint }) => (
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
          title={`Tasks for ${me.name}`}
          description="Sorted by due date — click a task to view details, add work links, and comment"
        />
        <div className="space-y-3">
          {mine.length === 0 && (
            <PlaceholderNote label="No tasks assigned to this role yet. Switch role to see different task sets." />
          )}
          {mine.map(({ task, assignment }) => {
            const itemOverdue =
              assignment.status !== 'Done' && isOverdue(task);

            return (
              <Link key={task.id} to={`/tasks/${task.id}`} className="block">
                <Card className="p-5 transition hover:border-indigo-200 hover:shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{task.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        {task.description}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Due{' '}
                        {new Date(task.dueDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                        {itemOverdue && (
                          <span className="font-medium text-rose-600">· Overdue</span>
                        )}
                        <span className="mx-1">·</span>Created by {task.createdBy}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={taskStatusStyles[assignment.status]}>
                        {assignment.status}
                      </Badge>
                      <Badge className={priorityStyles[task.priority]}>
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}