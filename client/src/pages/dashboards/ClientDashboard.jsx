import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { dashboardService } from '@/services/endpoints.js';
import { Badge, formatDate } from '@/utils/ui.jsx';

const ClientDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.client()
      .then((r) => setData(r.data))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card p-6 skeleton h-40" />;
  if (!data) return <EmptyState title="No data" message="Unable to load your cases right now." />;

  return (
    <div className="space-y-6">
      <PageHeader title="My Cases" subtitle="Track the status of your legal matters" />

      <div className="card p-4">
        <div className="font-semibold mb-3">Cases</div>
        {data.myCases.length === 0 ? (
          <p className="text-sm text-ink-500">You don't have any cases yet.</p>
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>Case</th>
                <th>Lawyer</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Next Hearing</th>
              </tr>
            </thead>
            <tbody>
              {data.myCases.map((c) => (
                <tr key={c._id}>
                  <td>
                    <Link to={`/client/cases/${c._id}`} className="text-brand-700 hover:underline font-medium">
                      {c.caseNumber}
                    </Link>
                    <div className="text-xs text-ink-500 line-clamp-1">{c.title}</div>
                  </td>
                  <td>{c.assignedLawyer?.name || '—'}</td>
                  <td><Badge kind="status" value={c.status}>{c.status.replace('_', ' ')}</Badge></td>
                  <td><Badge kind="priority" value={c.priority}>{c.priority}</Badge></td>
                  <td>{formatDate(c.nextHearingDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="font-semibold mb-3">Upcoming Hearings</div>
          {data.upcomingHearings.length === 0 ? (
            <p className="text-sm text-ink-500">No hearings scheduled.</p>
          ) : (
            <ul className="space-y-2">
              {data.upcomingHearings.map((h) => (
                <li key={h._id} className="flex justify-between border-b border-ink-100 pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{h.purpose || 'Hearing'}</div>
                    <div className="text-xs text-ink-500">{h.case?.caseNumber} — {h.court}</div>
                  </div>
                  <div className="text-xs text-ink-500">{formatDate(h.date)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Recent Documents</div>
          {data.recentDocuments.length === 0 ? (
            <p className="text-sm text-ink-500">No client-visible documents yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.recentDocuments.map((d) => (
                <li key={d._id} className="flex justify-between border-b border-ink-100 pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{d.originalName}</div>
                    <div className="text-xs text-ink-500">{d.case?.caseNumber}</div>
                  </div>
                  <div className="text-xs text-ink-500">{formatDate(d.createdAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
