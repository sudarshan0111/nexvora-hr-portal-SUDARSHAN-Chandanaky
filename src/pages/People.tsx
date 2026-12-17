import { useState } from 'react';
import { CalendarDays, Mail, MapPin, Search, UserCheck } from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import { employmentTypeStyles, personStatusStyles } from '@/data/mockData';
import { Badge, Card, PlaceholderNote, SectionHeader } from '@/components/ui';

export default function People() {
  const { people } = usePortal();
  const [query, setQuery] = useState('');

  const nameById = (id: string | null): string => {
    if (!id) return '—';
    const p = people.find((x) => x.id === id);
    return p?.name ?? '—';
  };

  const filtered = people.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.department.toLowerCase().includes(query.toLowerCase()) ||
      p.email.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="People directory"
        description={`${people.length} team members — employees and interns`}
      />

      <label className="relative block sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, title, or department…"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 && <PlaceholderNote label="No people match your search." />}
        {filtered.map((p) => (
          <Card key={p.id} className="p-5 transition hover:shadow-md">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${p.avatarColor}`}
              >
                {p.name.split(' ').map((n) => n[0]).join('')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900">{p.name}</p>
                    <p className="text-sm text-slate-500">{p.title}</p>
                  </div>
                  <Badge className={personStatusStyles[p.status]}>{p.status}</Badge>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{p.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {p.location}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                    Joined{' '}
                    {new Date(p.startDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                    Reports to {nameById(p.reportingToId)}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge className={employmentTypeStyles[p.type]}>{p.type}</Badge>
                  <Badge className="bg-slate-100 text-slate-600 ring-slate-200">{p.department}</Badge>
                  <Badge className="bg-indigo-50 text-indigo-700 ring-indigo-200">{p.role}</Badge>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
