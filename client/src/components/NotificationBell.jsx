import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext.jsx';
import { formatDateTime } from '@/utils/ui.jsx';

const NotificationBell = () => {
  const { items, unread, markAllRead, markRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button className="btn-ghost relative" onClick={() => setOpen((o) => !o)} aria-label="Notifications">
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] rounded-full h-4 min-w-4 px-1 grid place-items-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-ink-200 rounded-xl shadow-card z-50">
          <div className="flex items-center justify-between px-4 py-2 border-b border-ink-200">
            <span className="text-sm font-semibold">Notifications</span>
            <button onClick={markAllRead} className="text-xs text-brand-700 hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {items.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-ink-500">No notifications yet.</div>
            )}
            {items.map((n) => (
              <button
                key={n._id}
                onClick={() => markRead(n._id)}
                className={`w-full text-left px-4 py-3 border-b border-ink-100 hover:bg-ink-50 ${n.isRead ? '' : 'bg-blue-50/40'}`}
              >
                <div className="text-sm font-medium">{n.title}</div>
                <div className="text-xs text-ink-500 line-clamp-2">{n.message}</div>
                <div className="text-[10px] text-ink-500 mt-1">{formatDateTime(n.createdAt)}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
