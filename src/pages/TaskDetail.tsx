import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Link2,
  MessageSquare,
  RotateCcw,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import {
  getOverallTaskStatus,
  isOverdue,
  priorityStyles,
  taskStatusStyles,
  type TaskStatus,
} from '@/data/mockData';
import { Badge, Card, PlaceholderNote } from '@/components/ui';

const statusFlow: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export default function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const {
    tasks,
    comments,
    role,
    me,
    updateAssigneeStatus,
    addWorkLink,
    approveAssigneeTask,
    sendBackAssigneeTask,
    addComment,
    deleteTask,
  } = usePortal();

  const [draft, setDraft] = useState('');
  const [linkDrafts, setLinkDrafts] = useState<Record<string, string>>({});
  const [sendBackTarget, setSendBackTarget] = useState<string | null>(null);
  const [sendBackReason, setSendBackReason] = useState('');
  const [sendBackError, setSendBackError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Task not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          This task may have been removed, or the link is out of date.
        </p>
        <Link
          to="/all-tasks"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Back to all tasks
        </Link>
      </div>
    );
  }

  const canManage = role === 'Admin' || role === 'HR';
  const isAssignee = task.assignees.some((a) => a.userId === me.id);

  if (!canManage && !isAssignee) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Access restricted</h2>
        <p className="mt-2 text-sm text-slate-500">
          Only Admin, HR, and this task&apos;s assignees can view it.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  const overallStatus = getOverallTaskStatus(task);
  const taskComments = comments
    .filter((c) => c.taskId === task.id)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const sendComment = () => {
    const body = draft.trim();
    if (!body) return;
    addComment(task.id, body);
    setDraft('');
  };

  const handleAddWorkLink = (userId: string) => {
    const raw = (linkDrafts[userId] ?? '').trim();
    if (!raw) return;
    addWorkLink(task.id, userId, raw);
    setLinkDrafts((prev) => ({ ...prev, [userId]: '' }));
  };

  const handleConfirmSendBack = (userId: string) => {
    if (!sendBackReason.trim()) {
      setSendBackError('A comment is required when sending a task back.');
      return;
    }
    const ok = sendBackAssigneeTask(task.id, userId, sendBackReason);
    if (ok) {
      setSendBackTarget(null);
      setSendBackReason('');
      setSendBackError('');
    }
  };

  const handleDeleteTask = async () => {
    const ok = window.confirm(
      `Delete task "${task.title}"? This removes it for all assignees.`,
    );
    if (!ok) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
      navigate('/all-tasks');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={canManage ? '/all-tasks' : '/my-tasks'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        {canManage ? 'All tasks' : 'My tasks'}
      </Link>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-slate-900">{task.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {task.department} · Created by {task.createdBy} on{' '}
              {new Date(task.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={taskStatusStyles[overallStatus]}>{overallStatus}</Badge>
            <Badge className={priorityStyles[task.priority]}>{task.priority}</Badge>
            {role === 'Admin' && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteTask}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Deleting…' : 'Delete task'}
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 leading-relaxed text-slate-600">{task.description}</p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            Due{' '}
            {new Date(task.dueDate).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            {isOverdue(task) && (
              <span className="ml-1 font-medium text-rose-600">· Overdue</span>
            )}
          </span>
        </div>

        {task.referenceLinks.length > 0 && (
          <div className="mt-5 rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Link2 className="h-3.5 w-3.5" /> Reference links
            </p>
            <ul className="space-y-1.5">
              {task.referenceLinks.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 break-all text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                  >
                    {url}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Users className="h-4 w-4 text-slate-400" />
          Assignees
          <span className="text-sm font-normal text-slate-400">
            ({task.assignees.length})
          </span>
        </h3>

        <div className="mt-4 space-y-4">
          {task.assignees.map((a) => {
            const isSelf = a.userId === me.id;
            const canEditStatus = canManage || isSelf;
            const isInReview = a.status === 'In Review';
            const showingSendBack = sendBackTarget === a.userId;

            return (
              <div
                key={a.userId}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {a.name}
                      {isSelf && (
                        <span className="ml-1.5 text-xs font-normal text-slate-400">
                          (You)
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400">Updated {a.updatedAt}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={taskStatusStyles[a.status]}>{a.status}</Badge>
                    {canEditStatus && (
                      <select
                        value={a.status}
                        onChange={(e) =>
                          updateAssigneeStatus(
                            task.id,
                            a.userId,
                            e.target.value as TaskStatus,
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      >
                        {statusFlow.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Work links */}
                <div className="mt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Work links
                  </p>
                  {a.workLinks.length > 0 ? (
                    <ul className="mt-1.5 space-y-1">
                      {a.workLinks.map((url) => (
                        <li key={url}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 break-all text-xs font-medium text-indigo-600 hover:underline"
                          >
                            {url}
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-slate-400">No work links attached yet.</p>
                  )}

                  {(isSelf || canManage) && (
                    <div className="mt-2 flex gap-2">
                      <input
                        value={linkDrafts[a.userId] ?? ''}
                        onChange={(e) =>
                          setLinkDrafts((prev) => ({
                            ...prev,
                            [a.userId]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddWorkLink(a.userId);
                          }
                        }}
                        placeholder="https://github.com/... or Google Doc link"
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddWorkLink(a.userId)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Add link
                      </button>
                    </div>
                  )}
                </div>

                {/* Reviewer actions when In Review */}
                {canManage && isInReview && (
                  <div className="mt-3 border-t border-slate-200/70 pt-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => approveAssigneeTask(task.id, a.userId)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve (Done)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSendBackTarget(showingSendBack ? null : a.userId);
                          setSendBackReason('');
                          setSendBackError('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Send Back
                      </button>
                    </div>

                    {showingSendBack && (
                      <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-white p-3">
                        <label className="block text-xs font-medium text-slate-700">
                          Reason for sending back (required)
                        </label>
                        <textarea
                          value={sendBackReason}
                          onChange={(e) => {
                            setSendBackReason(e.target.value);
                            setSendBackError('');
                          }}
                          rows={2}
                          placeholder="Explain what needs to be updated before approval…"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-100"
                        />
                        {sendBackError && (
                          <p className="text-xs text-rose-600">{sendBackError}</p>
                        )}
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSendBackTarget(null)}
                            className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmSendBack(a.userId)}
                            className="rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
                          >
                            Confirm send back
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <MessageSquare className="h-4 w-4 text-slate-400" />
          Comments
          <span className="text-sm font-normal text-slate-400">
            ({taskComments.length})
          </span>
        </h3>

        <div className="mt-5 space-y-4">
          {taskComments.length === 0 && (
            <PlaceholderNote label="No comments yet. Start the conversation below." />
          )}
          {taskComments.map((c) => {
            const isMe = c.authorName === me.name;
            return (
              <div key={c.id} className="flex gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${
                    isMe ? 'bg-indigo-600' : 'bg-slate-400'
                  }`}
                >
                  {c.authorName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1 rounded-lg bg-slate-50 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">{c.authorName}</p>
                    <Badge className="bg-white text-slate-500 ring-slate-200">
                      {c.authorRole}
                    </Badge>
                    <span className="text-[11px] text-slate-400">{c.timestamp}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-end gap-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendComment();
              }
            }}
            rows={2}
            placeholder="Write a comment… (Enter to send, Shift+Enter for a new line)"
            className="flex-1 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={sendComment}
            disabled={!draft.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send comment"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </Card>
    </div>
  );
}