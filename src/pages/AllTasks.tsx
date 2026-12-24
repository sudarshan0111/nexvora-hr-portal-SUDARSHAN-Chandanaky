import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Link2, Plus, Search, Trash2, X } from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import {
  getOverallTaskStatus,
  isOverdue,
  priorityStyles,
  taskStatusStyles,
  type Priority,
  type TaskStatus,
} from '@/data/mockData';
import { Badge, Card, PlaceholderNote, SectionHeader } from '@/components/ui';

const filters: (TaskStatus | 'All')[] = ['All', 'To Do', 'In Progress', 'In Review', 'Done'];
const departments = ['Engineering', 'People Ops', 'Finance', 'Marketing', 'Sales', 'Design'] as const;
const priorities: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];

function CreateTaskPanel() {
  const { people, addTask } = usePortal();
  const activePeople = people.filter((p) => p.status === 'Active');

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    activePeople[0]?.id ? [activePeople[0].id] : [],
  );
  const [department, setDepartment] = useState<(typeof departments)[number]>('Engineering');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState('2026-12-31');
  const [referenceLinksText, setReferenceLinksText] = useState('');
  const [error, setError] = useState('');

  const [teamLeadId, setTeamLeadId] = useState('');

  const teamLeads = people.filter(
    (p) =>
      p.status === 'Active' &&
      (p.role === 'HR' || p.title.toLowerCase().includes('team lead')),
  );

  const teamMembers = activePeople.filter(
    (p) => !teamLeadId || p.reportingToId === teamLeadId,
  );

  const selectTeam = (id: string) => {
    setTeamLeadId(id);
    setAssigneeIds([]);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
      >
        <Plus className="h-4 w-4" /> New task
      </button>
    );
  }

  const toggleAssignee = (id: string) => {
    setAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please give the task a title.');
      return;
    }
    if (assigneeIds.length === 0) {
      setError('Select at least one active assignee.');
      return;
    }

    const referenceLinks = referenceLinksText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    addTask({
      title: title.trim(),
      description: description.trim(),
      assigneeIds,
      department,
      priority,
      dueDate,
      referenceLinks,
    });

    setOpen(false);
    setTitle('');
    setDescription('');
    setReferenceLinksText('');
    setTeamLeadId('');
    setAssigneeIds([]);
    setError('');
  };

  const field =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">Create a task</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close form"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            className={field}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Add context or acceptance criteria…"
            className={field}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Team / Guidance
          </label>
          <select
            value={teamLeadId}
            onChange={(e) => selectTeam(e.target.value)}
            className={field}
          >
            <option value="">All teams</option>
            {teamLeads.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.name} — {lead.title}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Assignees ({assigneeIds.length} selected)
          </span>
          <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-2">
            {teamMembers.map((p) => {
              const checked = assigneeIds.includes(p.id);
              return (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition ${
                    checked
                      ? 'border-indigo-300 bg-indigo-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAssignee(p.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="truncate font-medium">{p.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-slate-400">{p.type}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value as (typeof departments)[number])}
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
          <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className={field}
          >
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Reference links (optional)
          </label>
          <input
            value={referenceLinksText}
            onChange={(e) => setReferenceLinksText(e.target.value)}
            placeholder="https://github.com/..., https://docs.google.com/..."
            className={field}
          />
        </div>
        {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            Create task
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function AllTasks() {
  const { role, tasks, deleteTask } = usePortal();
  const [status, setStatus] = useState<TaskStatus | 'All'>('All');
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = tasks
    .filter((t) => {
      const overall = getOverallTaskStatus(t);
      const matchesStatus = status === 'All' || overall === status;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.assignees.some((a) => a.name.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const handleDelete = async (taskId: string, taskTitle: string) => {
    const ok = window.confirm(
      `Delete task "${taskTitle}"? This removes it for all assignees.`,
    );
    if (!ok) return;
    setDeletingId(taskId);
    try {
      await deleteTask(taskId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="All tasks"
        description="Every task across the company, soonest due first"
      />

      <CreateTaskPanel />

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks or assignees…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              type="button"
              key={f}
              onClick={() => setStatus(f)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                status === f
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && <PlaceholderNote label="No tasks match this filter." />}
        {filtered.map((t) => {
          const overallStatus = getOverallTaskStatus(t);
          const assigneeSummary =
            t.assignees.length > 0
              ? t.assignees.map((a) => a.name).join(', ')
              : 'Unassigned';

          return (
            <Card key={t.id} className="p-5 transition hover:border-indigo-200 hover:shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <Link to={`/tasks/${t.id}`} className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900">{t.title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {assigneeSummary} · {t.department}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Due{' '}
                      {new Date(t.dueDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    {t.referenceLinks.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Link2 className="h-3.5 w-3.5" />
                        {t.referenceLinks.length} ref link
                        {t.referenceLinks.length > 1 ? 's' : ''}
                      </span>
                    )}
                    {isOverdue(t) && (
                      <span className="font-medium text-rose-600">· Overdue</span>
                    )}
                  </p>
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={taskStatusStyles[overallStatus]}>{overallStatus}</Badge>
                  <Badge className={priorityStyles[t.priority]}>{t.priority}</Badge>
                  {role === 'Admin' && (
                    <button
                      type="button"
                      disabled={deletingId === t.id}
                      onClick={() => handleDelete(t.id, t.title)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === t.id ? 'Deleting…' : 'Delete'}
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}