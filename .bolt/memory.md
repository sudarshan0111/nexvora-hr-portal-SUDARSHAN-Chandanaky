# Project memory

## Product intent & audience

- **Nexvora HR Portal** (hr.wearenexvora.in) — internal HR portal for Admin, HR, Employee, and Intern roles. Phase 1 built; mock data only, no backend.
- Routes: Dashboard, My Tasks, All Tasks & Create Task (Admin/HR), Task Detail (Admin/HR/assignees), People (Admin/HR), My Profile, Settings & Activity Log (Admin).
- Dashboard is role-aware: Admin/HR see open/overdue/in-review counts, team size, per-person workload with progress bars + overdue flags, upcoming deadlines; Employee/Intern see only their tasks sorted by due date with a welcome banner.
- Task statuses: To do, In progress, In review, Done. Overdue derived from today's date.
- My Profile intentionally excludes Aadhaar, PAN, bank, and salary fields.
- **New Phase 1 alignment requested (not yet implemented — prior run ended before changes; verify current code state next run):**
  - Multi-assignee tasks: each assignee has own status; reference links at creation; assignees submit work links (GitHub/Drive/live URLs) on Task Detail.
  - Review loop: Admin/HR Approve ("In review" → "Done") or Send Back with required comment (→ "In progress"); all assignments/comments/send-backs/approvals logged to notifications + Admin activity log.
  - People scope strictly Employee/Intern types, Active/Deactivated statuses (remove on-leave/onboarding/part-time/contract labels); Add/Edit/Deactivate person modal (Admin/HR only).
  - No new sensitive fields (Aadhaar, PAN, bank, salary, attendance, leave, payroll).

## Brand personality & voice

- Clean, modern, professional internal-tool tone.
- Friendly access-restricted cards instead of hard blocks.

## Visual design & UX direction

- Light theme: slate/neutral backgrounds, white sidebar, subtle borders, indigo primary accents.
- Status/priority badges with distinct colors; red unread-count badge on notification bell.
- Desktop left sidebar; mobile hamburger slide-in drawer; top bar with page title, bell dropdown, avatar/name, Preview Role switcher.
- Components: stat cards, vertical activity timeline, filter pills, search inputs, colored avatars, collapsible create-task form, workload progress bars.
- Fully responsive phone → desktop.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind + React Router; lucide-react icons only.
- Central context holds mutable task/comment state with add functions; all mock data (users, tasks, comments, notifications, activity) in `src/data/mockData.ts` so future `/api/*` endpoints only touch the context.
- Preview Role switcher (Amara=Admin, Daniel=HR, Priya=Employee, Omar=Intern) for UI testing via role context.
- Restricted routes render an access-restricted card rather than blocking navigation.
- Explicitly excluded per requirements: backend APIs, auth logic, file uploaders, attendance, leave, payroll.
- Uses `@/` path alias; `tasks.filter` uses a callback to avoid the optional-second-arg overload issue.
- Planned rework order (next run): data model first (task assignments array with per-assignee status), then context/mutations, then Task Detail review actions, then People modal — one piece at a time.

## Open questions & assumptions

- No authentication — role switching is demo-only; real auth/role enforcement needed later (keep requirements/secure-storage references for when it lands; never store credentials in this file).
- Tasks, people, comments, and activity log are candidates for live records once backend exists.
- Notification contents and dashboard metrics are placeholder mock values; overdue flags shift as real dates pass.
- Unconfirmed whether the four new requirements are implemented yet — check current code state before building on them.