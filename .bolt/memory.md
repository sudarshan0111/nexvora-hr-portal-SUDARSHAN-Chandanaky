# Project memory

## Product intent & audience

- **Nexvora HR Portal** (hr.wearenexvora.in) — internal HR portal for Admin, HR, Employee, and Intern roles. Phase 1 built; mock data with a real API hydration layer via a Cloudflare Worker backend (`worker/src/index.ts`).
- Routes: Dashboard, My Tasks, All Tasks & Create Task (Admin/HR), Task Detail (Admin/HR/assignees), People (Admin/HR), My Profile, Settings & Activity Log (Admin).
- Dashboard is role-aware: Admin/HR see open/overdue/in-review counts, team size, per-person workload with progress bars + overdue flags, upcoming deadlines; Employee/Intern see only their tasks sorted by due date with a welcome banner.
- Task statuses: To do, In progress, In review, Done. Overdue derived from today's date.
- My Profile intentionally excludes Aadhaar, PAN, bank, and salary fields.
- Phase 1 alignment requirements (multi-assignee per-assignee status, reference/work links, review approve/send-back loop, People scope limited to Employee/Intern with Active/Deactivated): implementation state was previously unverified — assume may still be pending; check code before building on them.

## Brand personality & voice

- Clean, modern, professional internal-tool tone.
- Friendly access-restricted cards instead of hard blocks; friendly error banners ("demo data is being shown, edits may not persist") rather than raw failure dumps.

## Visual design & UX direction

- Light theme: slate/neutral backgrounds, white sidebar, subtle borders, indigo primary accents.
- Status/priority badges with distinct colors; red unread-count badge on notification bell.
- Desktop left sidebar; mobile hamburger slide-in drawer; top bar with page title, bell dropdown, avatar/name, Preview Role switcher.
- Components: stat cards, vertical activity timeline, filter pills, search inputs, colored avatars, collapsible create-task form, workload progress bars.
- Error pattern: amber banner for API/noticeable errors (used on People page); keep modals open and disable submit on failed server writes instead of closing silently.
- Fully responsive phone → desktop.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind + React Router; lucide-react icons only.
- **API layer (`src/lib/api.ts`)**: base URL from `import.meta.env.VITE_API_BASE_URL` when set (trimmed, trailing slash stripped), otherwise local default. Non-2xx responses surfaced as errors including HTTP status and endpoint; network failures name the attempted address.
- **Context (`src/context/PortalContext.tsx`)**: exposes an app-wide `apiError` state populated when getPeople/getTasks/getNotifications or createPerson fails; `addPerson` returns a success boolean and clears the error on success. If the API returns zero tasks, seed/mock tasks are retained rather than wiping the list. Clear `apiError` before relying on it.
- **People page (`src/pages/People.tsx`)**: amber banner on API load failure; on server-side create failure the add-person modal stays open and submit is guarded/disabled.
- Worker (`worker/src/index.ts`) is off-limits to frontend edits unless requested.
- All mock data (users, tasks, comments, notifications, activity) in `src/data/mockData.ts`; context holds mutable state with add functions.
- Preview Role switcher (Amara=Admin, Daniel=HR, Priya=Employee, Omar=Intern) for UI testing via role context.
- Restricted routes render an access-restricted card rather than blocking navigation.
- Explicitly excluded: auth logic, file uploaders, attendance, leave, payroll.
- Uses `@/` path alias; `tasks.filter` uses a callback to avoid the optional-second-arg overload issue.
- Error/edge paths were only verified via build/type-check, not live behavior — runtime error states untested against a real unreachable server.

## Open questions & assumptions

- No frontend authentication — role switching is demo-only; real auth/role enforcement needed later (keep requirements/secure-storage references for when it lands; never store credentials in this file).
- `VITE_API_BASE_URL` must be set in the deployment environment for the app to reach the production worker; the local fallback only suits dev.
- Whether the multi-assignee/review-loop/People-scope requirements are implemented is still unconfirmed — verify before extending.
- Notification contents and dashboard metrics are placeholder mock values; overdue flags shift as real dates pass.
- Untested at runtime: how error banners and guarded submits behave under an actually unreachable server; API retry/loading UX not yet specified.