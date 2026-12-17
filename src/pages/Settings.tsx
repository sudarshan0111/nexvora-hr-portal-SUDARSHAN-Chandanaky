import { useState } from 'react';
import {
  Activity,
  Bell,
  Globe,
  Lock,
  Palette,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import { Card, SectionHeader } from '@/components/ui';

type LogCategory = 'All' | 'People' | 'Tasks' | 'Access' | 'System';

const logCategories: LogCategory[] = ['All', 'People', 'Tasks', 'Access', 'System'];

const categoryStyles: Record<string, string> = {
  People: 'bg-sky-50 text-sky-700 ring-sky-200',
  Tasks: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  System: 'bg-slate-100 text-slate-600 ring-slate-200',
  Access: 'bg-amber-50 text-amber-700 ring-amber-200',
};

export default function Settings() {
  const { activityLog } = usePortal();
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<LogCategory>('All');

  const visibleLog =
    categoryFilter === 'All'
      ? activityLog
      : activityLog.filter((entry) => entry.category === categoryFilter);

  const toggles = [
    {
      icon: Bell,
      label: 'Email notifications',
      desc: 'Receive an email when a task is assigned or due soon.',
      value: emailNotifs,
      set: setEmailNotifs,
    },
    {
      icon: Activity,
      label: 'Weekly digest',
      desc: 'A Monday-morning summary of portal activity.',
      value: weeklyDigest,
      set: setWeeklyDigest,
    },
    {
      icon: Palette,
      label: 'Compact mode',
      desc: 'Tighter spacing and smaller cards across the portal.',
      value: compactMode,
      set: setCompactMode,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-6">
            <SectionHeader
              title="Preferences"
              description="These settings are demo-only for now"
            />
            <div className="divide-y divide-slate-100">
              {toggles.map(({ icon: Icon, label, desc, value, set }) => (
                <label
                  key={label}
                  className="flex cursor-pointer items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <span className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-4 w-4 text-slate-400" />
                    <span>
                      <span className="block text-sm font-medium text-slate-900">
                        {label}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {desc}
                      </span>
                    </span>
                  </span>
                  <button
                    role="switch"
                    aria-checked={value}
                    onClick={() => set(!value)}
                    className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
                      value ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        value ? 'translate-x-[22px]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </label>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <SectionHeader
              title="Security"
              description="Account and access controls"
            />
            <div className="space-y-3">
              {[
                {
                  icon: Lock,
                  label: 'Change password',
                  desc: 'Update your sign-in credentials',
                },
                {
                  icon: ShieldCheck,
                  label: 'Two-factor authentication',
                  desc: 'Add a second step at sign-in',
                },
                {
                  icon: Globe,
                  label: 'Active sessions',
                  desc: 'Review devices signed into this account',
                },
              ].map(({ icon: Icon, label, desc }) => (
                <button
                  key={label}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span>
                      <span className="block text-sm font-medium text-slate-900">
                        {label}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {desc}
                      </span>
                    </span>
                  </span>
                  <span className="text-sm font-medium text-indigo-600">
                    Manage
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="h-fit p-6">
          <SectionHeader
            title="Activity log"
            description="Most recent first"
          />
          <div className="mb-4 flex flex-wrap gap-1.5">
            {logCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <ol className="relative space-y-5 border-l border-slate-200 pl-5">
            {visibleLog.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-4 ring-white" />
                <p className="text-sm font-medium text-slate-900">{a.action}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {a.detail}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>{a.actor}</span>
                  <span>·</span>
                  <span>{a.timestamp}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-medium ring-1 ring-inset ${categoryStyles[a.category]}`}
                  >
                    {a.category}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}