// [SECTION 1: IMPORTS & CONSTANTS]
import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import {
  personStatusStyles,
  personTypeStyles,
  personTypes,
  roles,
  type Department,
  type Person,
  type PersonStatus,
  type PersonType,
  type Role,
} from '@/data/mockData';
import { Badge, Card, PlaceholderNote, SectionHeader } from '@/components/ui';

const departments: Department[] = [
  'Engineering',
  'People Ops',
  'Finance',
  'Marketing',
  'Sales',
  'Design',
];

const statusFilters: (PersonStatus | 'All')[] = ['All', 'Active', 'Deactivated'];

// [SECTION 2: ADD / EDIT PERSON MODAL]
interface PersonModalProps {
  initial?: Person | null;
  people: Person[];
  submissionBlocked: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    title: string;
    role: Role;
    type: PersonType;
    department: Department;
    email: string;
    location: string;
    reportingToId: string | null;
    startDate: string;
  }) => void | Promise<void>;
}

function PersonModal({ initial, people, submissionBlocked, onClose, onSave }: PersonModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [role, setRole] = useState<Role>(initial?.role ?? 'Employee');
  const [type, setType] = useState<PersonType>(initial?.type ?? 'Employee');
  const [department, setDepartment] = useState<Department>(
    initial?.department ?? 'Engineering',
  );
  const [email, setEmail] = useState(initial?.email ?? '');
  const [location, setLocation] = useState(initial?.location ?? 'Bengaluru, IN');
  const [reportingToId, setReportingToId] = useState<string>(
    initial?.reportingToId ?? '',
  );
  const [startDate, setStartDate] = useState(
    initial?.startDate ?? '2026-12-17',
  );
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Name and work email are required.');
      return;
    }
    if (!initial && role !== 'Employee' && role !== 'Intern') {
      setError('Select Employee or Intern.');
      return;
    }
    if (submissionBlocked) return;
    await onSave({
      name: name.trim(),
      title: title.trim() || role,
      role,
      type,
      department,
      email: email.trim(),
      location: location.trim() || 'Remote',
      reportingToId: reportingToId || null,
      startDate,
    });
  };

  const field =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

  const managerOptions = people.filter(
    (p) => p.status === 'Active' && p.id !== initial?.id,
  );

  const availableRoles: Role[] = initial ? roles : ['Employee', 'Intern'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-lg p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            {initial ? 'Edit person' : 'Add person'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Rao"
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Work email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@nexvora.com"
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Job title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Software Engineer"
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Location
            </label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bengaluru, IN"
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Portal role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className={field}
            >
              {availableRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PersonType)}
              className={field}
            >
              {personTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
              className={field}
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Joining date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={field}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Reporting to
            </label>
            <select
              value={reportingToId}
              onChange={(e) => setReportingToId(e.target.value)}
              className={field}
            >
              <option value="">None (top-level)</option>
              {managerOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.title}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}

          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submissionBlocked}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {initial ? 'Save changes' : 'Add person'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// [SECTION 3: PEOPLE DIRECTORY PAGE & FILTERING]
export default function People() {
  const {
    role,
    me,
    people,
    apiError,
    addPerson,
    updatePerson,
    togglePersonStatus,
    deletePerson,
  } = usePortal();
  const canManage = role === 'Admin' || role === 'HR';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PersonStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const nameById = (id: string | null): string => {
    if (!id) return '—';
    const p = people.find((x) => x.id === id);
    return p?.name ?? '—';
  };

  const activeCount = people.filter((p) => p.status === 'Active').length;

  const teamLeads = useMemo(() => {
    const managerIds = new Set(
      people.map((p) => p.reportingToId).filter(Boolean) as string[],
    );
    return people.filter(
      (p) =>
        p.role === 'HR' ||
        p.title.toLowerCase().includes('team lead') ||
        managerIds.has(p.id),
    );
  }, [people]);

  const filtered = useMemo(() => {
    const managerIds = new Set(
      people.map((p) => p.reportingToId).filter(Boolean) as string[],
    );
    const q = query.toLowerCase();

    return people.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q);

      if (!matchesStatus || !matchesQuery) return false;
      if (!canManage || categoryFilter === 'all') return true;

      if (categoryFilter === 'leaders') {
        return (
          p.role === 'Admin' ||
          p.role === 'HR' ||
          p.title.toLowerCase().includes('team lead') ||
          managerIds.has(p.id)
        );
      }
      if (categoryFilter === 'employees') return p.type === 'Employee';
      if (categoryFilter === 'interns') return p.type === 'Intern';
      if (categoryFilter === 'unassigned') {
        return p.status === 'Active' && !p.reportingToId && p.role !== 'Admin';
      }
      if (categoryFilter.startsWith('team:')) {
        const leadId = categoryFilter.replace('team:', '');
        const directOrPeer = people
          .filter((member) => member.reportingToId === leadId)
          .map((member) => member.id);
        return (
          p.id === leadId ||
          p.reportingToId === leadId ||
          (p.reportingToId !== null && directOrPeer.includes(p.reportingToId))
        );
      }
      if (categoryFilter.startsWith('dept:')) {
        const dept = categoryFilter.replace('dept:', '');
        return p.department === dept;
      }
      return true;
    });
  }, [people, statusFilter, query, canManage, categoryFilter]);

  const handleSave = async (data: {
    name: string;
    title: string;
    role: Role;
    type: PersonType;
    department: Department;
    email: string;
    location: string;
    reportingToId: string | null;
    startDate: string;
  }) => {
    if (editing) {
      await updatePerson(editing.id, data);
      setSaveFailed(false);
      setModalOpen(false);
      return;
    }
    const ok = await addPerson(data);
    if (!ok) {
      setSaveFailed(true);
      return;
    }
    setSaveFailed(false);
    setModalOpen(false);
  };

  const handleDelete = async (person: Person) => {
    const ok = window.confirm(
      `Delete ${person.name} permanently? This cannot be undone.`,
    );
    if (!ok) return;
    setDeletingId(person.id);
    try {
      await deletePerson(person.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* [SECTION 4: HEADER & SEARCH / STATUS CONTROLS] */}
      <SectionHeader
        title="People directory"
        description={`${activeCount} active · ${people.length} total team members (employees and interns)`}
        action={
          canManage ? (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setSaveFailed(false);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> Add person
            </button>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative block flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ID, name, title, or department…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {statusFilters.map((f) => (
            <button
              type="button"
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === f
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}

          {canManage && (
            <select
              aria-label="Filter people by category or team"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="ml-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">Filter: All categories</option>
              <optgroup label="Role & type">
                <option value="leaders">Leaders (Admin / HR / Leads)</option>
                <option value="employees">Employees</option>
                <option value="interns">Interns</option>
                <option value="unassigned">Unassigned (No manager)</option>
              </optgroup>
              {teamLeads.length > 0 && (
                <optgroup label="Teams">
                  {teamLeads.map((lead) => (
                    <option key={lead.id} value={`team:${lead.id}`}>
                      Team: {lead.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Departments">
                {departments.map((dept) => (
                  <option key={dept} value={`dept:${dept}`}>
                    Dept: {dept}
                  </option>
                ))}
              </optgroup>
            </select>
          )}
        </div>
      </div>

      {apiError && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-sm text-amber-900">
            <p className="font-medium">Live data could not be loaded</p>
            <p className="mt-0.5 text-amber-800">{apiError}</p>
            <p className="mt-0.5 text-amber-700">
              Showing locally stored demo data instead. Adding or editing people may
              not be saved until the connection is restored.
            </p>
          </div>
        </div>
      )}

      {/* [SECTION 5: PEOPLE CARDS GRID WITH READ-ONLY ID BADGE] */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 && (
          <PlaceholderNote label="No people match your search or filter." />
        )}
        {filtered.map((p) => (
          <Card
            key={p.id}
            className={`p-5 transition hover:shadow-md ${
              p.status === 'Deactivated' ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${p.avatarColor}`}
              >
                {p.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <Badge className="bg-slate-100 font-mono text-[11px] text-slate-600 ring-slate-200">
                        {p.id}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">{p.title}</p>
                  </div>
                  <Badge className={personStatusStyles[p.status]}>
                    {p.status}
                  </Badge>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{p.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />{' '}
                    {p.location}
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
                  <Badge className={personTypeStyles[p.type]}>{p.type}</Badge>
                  <Badge className="bg-slate-100 text-slate-600 ring-slate-200">
                    {p.department}
                  </Badge>
                  <Badge className="bg-indigo-50 text-indigo-700 ring-indigo-200">
                    {p.role}
                  </Badge>
                </div>

                {canManage && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p);
                        setSaveFailed(false);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePersonStatus(p.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                        p.status === 'Active'
                          ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {p.status === 'Active' ? (
                        <>
                          <UserMinus className="h-3 w-3" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3 w-3" /> Reactivate
                        </>
                      )}
                    </button>
                    {role === 'Admin' && p.id !== me.id && (
                      <button
                        type="button"
                        disabled={deletingId === p.id}
                        onClick={() => handleDelete(p)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />{' '}
                        {deletingId === p.id ? 'Deleting…' : 'Delete'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* [SECTION 6: MODAL MOUNT] */}
      {modalOpen && (
        <PersonModal
          initial={editing}
          people={people}
          submissionBlocked={saveFailed}
          onClose={() => {
            setModalOpen(false);
            setSaveFailed(false);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}