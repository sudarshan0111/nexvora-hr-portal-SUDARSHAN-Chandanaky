import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  BriefcaseBusiness,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  LogOut,
  Menu,
  Settings2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '@/context/PortalContext';
import type { Role } from '@/data/mockData';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['Admin', 'HR', 'Employee', 'Intern'],
  },
  {
    to: '/my-tasks',
    label: 'My Tasks',
    icon: ListTodo,
    roles: ['Admin', 'HR', 'Employee', 'Intern'],
  },
  {
    to: '/all-tasks',
    label: 'All Tasks & Create Task',
    icon: ListChecks,
    roles: ['Admin', 'HR'],
  },
  {
    to: '/people',
    label: 'People',
    icon: Users,
    roles: ['Admin', 'HR'],
  },
  {
    to: '/profile',
    label: 'My Profile',
    icon: UserRound,
    roles: ['Admin', 'HR', 'Employee', 'Intern'],
  },
  {
    to: '/settings',
    label: 'Settings & Activity Log',
    icon: Settings2,
    roles: ['Admin'],
  },
];

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/my-tasks': 'My Tasks',
  '/all-tasks': 'All Tasks',
  '/people': 'People',
  '/profile': 'My Profile',
  '/settings': 'Settings & Activity Log',
};

const avatarColors: Record<Role, string> = {
  Admin: 'bg-indigo-600',
  HR: 'bg-sky-600',
  Employee: 'bg-emerald-600',
  Intern: 'bg-amber-600',
};

export default function AppShell() {
  const {
    role,
    me,
    notifications,
    unreadCount,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? 'Dashboard';

  const visibleItems = navItems.filter((item) => item.roles.includes(role));
  const initials = me.name
    .split(' ')
    .map((n) => n[0])
    .join('');

  const navList = (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {visibleItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <Icon
            className={`h-[18px] w-[18px] ${
              location.pathname === to
                ? 'text-indigo-600'
                : 'text-slate-400 group-hover:text-slate-500'
            }`}
          />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <BriefcaseBusiness className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[15px] font-semibold leading-tight text-slate-900">Nexvora</p>
          <p className="text-xs leading-tight text-slate-500">HR Portal</p>
        </div>
      </div>
      {navList}
      <div className="border-t border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          All systems normal
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <h1 className="flex-1 truncate text-lg font-semibold text-slate-900">{title}</h1>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-900">Notifications</p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-400">
                      No notifications yet
                    </div>
                  ) : (
                    <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className={`w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                              n.read ? 'bg-white opacity-75' : 'bg-indigo-50/40'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-sm ${
                                  n.read
                                    ? 'font-medium text-slate-700'
                                    : 'font-semibold text-slate-900'
                                }`}
                              >
                                {n.title}
                              </p>
                              {!n.read && (
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                              {n.body}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-400">{n.time}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Current user */}
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold text-white ${avatarColors[role]}`}
            >
              {initials}
            </span>
            <div className="hidden sm:block">
              <p className="text-sm font-medium leading-tight text-slate-900">{me.name}</p>
              <p className="text-[11px] leading-tight text-slate-500">{role}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}