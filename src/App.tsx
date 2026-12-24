import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { PortalProvider, usePortal } from '@/context/PortalContext';
import AppShell from '@/components/AppShell';
import { LoginPage, type AuthUser } from '@/components/LoginPage';
import Dashboard from '@/pages/Dashboard';
import MyTasks from '@/pages/MyTasks';
import TaskDetail from '@/pages/TaskDetail';
import AllTasks from '@/pages/AllTasks';
import People from '@/pages/People';
import MyProfile from '@/pages/MyProfile';
import Settings from '@/pages/Settings';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';

function Restricted({ page, neededRoles }: { page: string; neededRoles: string[] }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
        <Lock className="h-6 w-6 text-rose-500" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Access restricted</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        {page} is only available to {neededRoles.join(' and ')} accounts. Sign in with an
        authorized account to access it.
      </p>
    </div>
  );
}

function AdminOnly({ children }: { children: ReactNode }) {
  const { role } = usePortal();
  return role === 'Admin' ? (
    <>{children}</>
  ) : (
    <Restricted page="This page" neededRoles={['Admin']} />
  );
}

function AdminHrOnly({ children }: { children: ReactNode }) {
  const { role } = usePortal();
  return role === 'Admin' || role === 'HR' ? (
    <>{children}</>
  ) : (
    <Restricted page="This page" neededRoles={['Admin', 'HR']} />
  );
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('nexvora_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Invalid session');
        const data = await res.json();
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem('nexvora_token');
        localStorage.removeItem('nexvora_user');
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('nexvora_token');
    if (token) {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem('nexvora_token');
    localStorage.removeItem('nexvora_user');
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <PortalProvider currentUser={user} onLogout={handleLogout}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="my-tasks" element={<MyTasks />} />
            <Route path="tasks/:taskId" element={<TaskDetail />} />
            <Route
              path="all-tasks"
              element={
                <AdminHrOnly>
                  <AllTasks />
                </AdminHrOnly>
              }
            />
            <Route
              path="people"
              element={
                <AdminHrOnly>
                  <People />
                </AdminHrOnly>
              }
            />
            <Route path="profile" element={<MyProfile />} />
            <Route
              path="settings"
              element={
                <AdminOnly>
                  <Settings />
                </AdminOnly>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PortalProvider>
  );
}