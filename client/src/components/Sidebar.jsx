import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext.jsx';
import {
  Briefcase,
  Calendar,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Scale,
  Shield,
  UserCog,
  Users,
  LogOut,
  X,
} from 'lucide-react';

const navByRole = {
  admin: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: UserCog },
    { to: '/admin/lawyers', label: 'Lawyers', icon: Scale },
    { to: '/admin/clients', label: 'Clients', icon: Users },
    { to: '/admin/cases', label: 'Cases', icon: Briefcase },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: Shield },
    { to: '/profile', label: 'Profile', icon: FileText },
  ],
  lawyer: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/lawyer/cases', label: 'My Cases', icon: Briefcase },
    { to: '/lawyer/hearings', label: 'Hearings', icon: Calendar },
    { to: '/lawyer/tasks', label: 'Tasks', icon: ClipboardList },
    { to: '/profile', label: 'Profile', icon: FileText },
  ],
  staff: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/staff/cases', label: 'Cases', icon: Briefcase },
    { to: '/staff/hearings', label: 'Hearings', icon: Calendar },
    { to: '/staff/tasks', label: 'Tasks', icon: ClipboardList },
    { to: '/profile', label: 'Profile', icon: FileText },
  ],
  client: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/client/cases', label: 'My Cases', icon: Briefcase },
    { to: '/profile', label: 'Profile', icon: FileText },
  ],
};

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = navByRole[user?.role] || [];

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/30 z-30 lg:hidden ${open ? 'block' : 'hidden'}`}
        onClick={onClose}
      />
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-ink-200 transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } transition-transform lg:translate-x-0 lg:transform-none flex flex-col`}
      >
        <div className="h-14 flex items-center justify-between px-5 border-b border-ink-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-brand-700 text-white grid place-items-center font-bold">L</div>
            <div className="font-semibold tracking-tight">Law Firm</div>
          </div>
          <button className="lg:hidden btn-ghost p-2" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                  isActive ? 'bg-brand-700 text-white' : 'text-ink-700 hover:bg-ink-100'
                }`
              }
            >
              <it.icon className="w-4 h-4" />
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-ink-200">
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-ink-700 hover:bg-ink-100"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
