import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { hearingService, taskService } from '@/services/endpoints.js';
import { Badge, formatDate } from '@/utils/ui.jsx';

const HearingsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    hearingService.list({ upcoming: 'true' })
      .then((r) => setItems(r.data || []))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="space-y-6">
      <PageHeader title="Hearings" subtitle="Upcoming hearings across your cases" />
      <div className="card overflow-hidden">
        {loading ? <div className="p-6 text-sm text-ink-500">Loading…</div> :
        items.length === 0 ? <EmptyState title="No upcoming hearings" /> : (
          <table className="table-base">
            <thead><tr><th>Date</th><th>Case</th><th>Court</th><th>Purpose</th></tr></thead>
            <tbody>
              {items.map((h) => (
                <tr key={h._id}>
                  <td>{formatDate(h.date)} · {h.time}</td>
                  <td><span className="font-medium text-brand-700">{h.case?.caseNumber}</span> — {h.case?.title}</td>
                  <td>{h.court}</td>
                  <td>{h.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const TasksPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    taskService.list().then((r) => setItems(r.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const setStatus = async (id, status) => {
    await taskService.setStatus(id, status);
    toast.success('Status updated');
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Tasks" subtitle="Manage your work" />
      <div className="card overflow-hidden">
        {loading ? <div className="p-6 text-sm text-ink-500">Loading…</div> :
        items.length === 0 ? <EmptyState title="No tasks" /> : (
          <table className="table-base">
            <thead><tr><th>Title</th><th>Case</th><th>Assigned</th><th>Due</th><th>Status</th></tr></thead>
            <tbody>
              {items.map((t) => (
                <tr key={t._id}>
                  <td className="font-medium">{t.title}<div className="text-xs text-ink-500">{t.description}</div></td>
                  <td>{t.case?.caseNumber || '—'}</td>
                  <td>{t.assignedTo?.name}</td>
                  <td>{formatDate(t.dueDate)}</td>
                  <td>
                    <select className="input max-w-[160px]" value={t.status} onChange={(e) => setStatus(t._id, e.target.value)}>
                      <option value="todo">todo</option>
                      <option value="in_progress">in_progress</option>
                      <option value="completed">completed</option>
                      <option value="overdue">overdue</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default HearingsPage;
