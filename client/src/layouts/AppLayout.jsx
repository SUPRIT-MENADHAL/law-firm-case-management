import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search, X } from 'lucide-react';
import Sidebar from '@/components/Sidebar.jsx';
import { useAuth } from '@/context/AuthContext.jsx';
import { useNotifications } from '@/context/NotificationContext.jsx';
import { initials } from '@/utils/ui.jsx';
import NotificationBell from '@/components/NotificationBell.jsx';

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-ink-50">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-ink-200 px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden btn-ghost p-2" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-semibold text-ink-900 hidden sm:block">Law Firm Case Management</h2>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink-100">
              <div className="w-7 h-7 rounded-full bg-brand-700 text-white text-xs font-semibold flex items-center justify-center">
                {initials(user?.name)}
              </div>
              <div className="text-sm leading-tight">
                <div className="font-medium">{user?.name}</div>
                <div className="text-ink-500 text-xs capitalize">{user?.role}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-ghost" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
