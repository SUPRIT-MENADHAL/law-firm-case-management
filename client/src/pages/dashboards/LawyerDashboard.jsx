import { useEffect, useState } from 'react';
import { Briefcase, Calendar, ClipboardList, FileText, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '@/components/PageHeader.jsx';
import StatCard from '@/components/StatCard.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { dashboardService } from '@/services/endpoints.js';
import { Badge, formatDate } from '@/utils/ui.jsx';

const LawyerDashboard = () => {
  const [data, setData] = useState(null);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardService.lawyer(), dashboardService.lawyer()]).catch(() => null);
    dashboardService.lawyer()
      .then(async (r) => {
        setData(r.data);
        // recent cases for the table
        const c = await fetch('/api/cases?limit=6', {
          headers: { Authorization: `Bearer ${localStorage.getItem('lfc_token')}` },
        }).then((x) => x.json());
        setCases(c.data?.items || []);
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Lawyer Dashboard" />
        <div className="card p-6 skeleton h-40" />
      </div>
    );
  }

  if (!data) return <EmptyState title="No data" message="Unable to load dashboard right now." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Lawyer Dashboard" subtitle="Your active work at a glance" />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Briefcase} label="Assigned" value={data.assignedCases} />
        <StatCard icon={Briefcase} label="Active" value={data.activeCases} />
        <StatCard icon={Calendar} label="Upcoming Hearings" value={data.upcomingHearings} />
        <StatCard icon={ClipboardList} label="Pending Tasks" value={data.pendingTasks} />
        <StatCard icon={AlertTriangle} label="Overdue Tasks" value={data.overdueTasks} />
        <StatCard icon={FileText} label="Recent Documents" value={data.recentDocuments.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="font-semibold mb-3">My Cases</div>
          {cases.length === 0 ? (
            <p className="text-sm text-ink-500">No cases assigned yet.</p>
          ) : (
            <table className="table-base">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Next Hearing</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <Link to={`/lawyer/cases/${c._id}`} className="text-brand-700 hover:underline font-medium">
                        {c.caseNumber}
                      </Link>
                      <div className="text-xs text-ink-500 line-clamp-1">{c.title}</div>
                    </td>
                    <td><Badge kind="status" value={c.status}>{c.status.replace('_', ' ')}</Badge></td>
                    <td><Badge kind="priority" value={c.priority}>{c.priority}</Badge></td>
                    <td>{formatDate(c.nextHearingDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Recent Documents</div>
          {data.recentDocuments.length === 0 ? (
            <p className="text-sm text-ink-500">No documents uploaded recently.</p>
          ) : (
            <ul className="space-y-2">
              {data.recentDocuments.map((d) => (
                <li key={d._id} className="flex items-center justify-between text-sm border-b border-ink-100 pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{d.originalName}</div>
                    <div className="text-xs text-ink-500">{d.case?.caseNumber} — {d.case?.title}</div>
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

export default LawyerDashboard;
