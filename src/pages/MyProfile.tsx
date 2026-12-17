import { Link } from 'react-router-dom';
import { CalendarDays, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import { Badge, Card, PlaceholderNote, SectionHeader } from '@/components/ui';

export default function MyProfile() {
  const { me, tasks } = usePortal();

  const myAssignments = tasks
    .map((task) => ({
      task,
      assignment: task.assignees.find((a) => a.userId === me.id),
    }))
    .filter(
      (
        item,
      ): item is { task: (typeof tasks)[number]; assignment: NonNullable<typeof item.assignment> } =>
        Boolean(item.assignment),
    );

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-400" />
        <div className="px-6 pb-6">
          <div className="-mt-10">
            <span
              className={`flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-semibold text-white ring-4 ring-white ${me.avatarColor}`}
            >
              {me.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{me.name}</h2>
              <p className="mt-0.5 text-sm text-slate-500">{me.title}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-indigo-50 text-indigo-700 ring-indigo-200">{me.role}</Badge>
              <Badge className="bg-slate-100 text-slate-600 ring-slate-200">{me.department}</Badge>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Mail, label: 'Email', value: me.email },
              { icon: MapPin, label: 'Location', value: me.location },
              {
                icon: CalendarDays,
                label: 'Start date',
                value: new Date(me.startDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                }),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4"
              >
                <Icon className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <section>
        <SectionHeader
          title="My assignments"
          description={`${myAssignments.length} task${myAssignments.length === 1 ? '' : 's'} currently linked to you`}
          action={
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Profile editing coming soon
            </span>
          }
        />
        {myAssignments.length === 0 ? (
          <PlaceholderNote label="Nothing assigned to you right now." />
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {myAssignments.map(({ task, assignment }) => (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="block rounded-lg border border-slate-100 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm"
              >
                <p className="text-sm font-medium text-slate-900">{task.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {assignment.status} · Due{' '}
                  {new Date(task.dueDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}