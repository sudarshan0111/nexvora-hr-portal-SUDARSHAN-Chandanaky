import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  MessageSquare,
  Send,
  UserRound,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import { isOverdue, priorityStyles, taskStatusStyles } from '@/data/mockData';
import { Badge, Card, PlaceholderNote } from '@/components/ui';
import type { TaskStatus } from '@/data/mockData';

const statusFlow: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export default function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const { tasks, comments, people, role, me, updateTaskStatus, addComment } = usePortal();
  const [draft, setDraft] = useState('');

  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Task not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          This task may have been removed, or the link is out of date.
        </p>
        <Link to="/all-tasks" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
          Back to all tasks
        </Link>
      </div>
    );
  }

  const canManage = role === 'Admin' || role === 'HR';
  const isAssignee = task.assigneeId === me.id;
  if (!canManage && !isAssignee) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Access restricted</h2>
        <p className="mt-2 text-sm text-slate-500">
          Only Admin, HR, and the task's assignee can view this task.
        </p>
        <Link to="/" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const taskComments = comments
    .filter((c) => c.taskId === task.id)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const assignee = people.find((p) => p.id === task.assigneeId);

  const send = () => {
    const body = draft.trim();
    if (!body) return;
    addComment(task.id, body);
    setDraft('');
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
              {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge className={taskStatusStyles[task.status]}>{task.status}</Badge>
            <Badge className={priorityStyles[task.priority]}>{task.priority}</Badge>
          </div>
        </div>

        <p className="mt-4 leading-relaxed text-slate-600">{task.description}</p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <UserRound className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Assignee</p>
              <p className="mt-0.5 text-sm font-medium text-slate-800">
                {assignee?.name ?? task.assigneeName}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Due date</p>
              <p className="mt-0.5 text-sm font-medium text-slate-800">
                {new Date(task.dueDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
                {isOverdue(task) && <span className="ml-1.5 font-medium text-rose-600">Overdue</span>}
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Status</p>
            {(canManage || isAssignee) && (
              <select
                value={task.status}
                onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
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
      </Card>

      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <MessageSquare className="h-4 w-4 text-slate-400" />
          Comments
          <span className="text-sm font-normal text-slate-400">({taskComments.length})</span>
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
                  {c.authorName.split(' ').map((n) => n[0]).join('')}
                </span>
                <div className="min-w-0 flex-1 rounded-lg bg-slate-50 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">{c.authorName}</p>
                    <Badge className="bg-white text-slate-500 ring-slate-200">{c.authorRole}</Badge>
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
                send();
              }
            }}
            rows={2}
            placeholder="Write a comment… (Enter to send, Shift+Enter for a new line)"
            className="flex-1 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            onClick={send}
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
