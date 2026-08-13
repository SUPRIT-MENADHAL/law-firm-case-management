import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { activityService } from '@/services/endpoints.js';
import { formatDateTime } from '@/utils/ui.jsx';

const AuditLogsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ action: '', user: '' });

  const load = () => {
    setLoading(true);
    activityService.list({ limit: 100, ...filters })
      .then((r) => setItems(r.data.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const id = setTimeout(load, 200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="System activity" />

      <div className="card p-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Action (e.g. CREATE_CASE)" value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} />
        <input className="input max-w-xs" placeholder="User id" value={filters.user} onChange={(e) => setFilters({ ...filters, user: e.target.value })} />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-ink-500">Loading…</div>
        ) : items.length === 0 ? (
          <EmptyState title="No activity" />
        ) : (
          <table className="table-base">
            <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Description</th><th>Case</th><th>IP</th></tr></thead>
            <tbody>
              {items.map((a) => (
                <tr key={a._id}>
                  <td className="whitespace-nowrap">{formatDateTime(a.timestamp || a.createdAt)}</td>
                  <td>{a.user?.name || '—'}<div className="text-xs text-ink-500">{a.user?.role}</div></td>
                  <td><span className="badge bg-ink-100 text-ink-700">{a.action}</span></td>
                  <td>{a.description}</td>
                  <td>{a.case?.caseNumber || '—'}</td>
                  <td className="text-xs text-ink-500">{a.ipAddress || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AuditLogsPage;
