import { useEffect, useState } from 'react';
import { Briefcase, Calendar, ClipboardList } from 'lucide-react';
import PageHeader from '@/components/PageHeader.jsx';
import StatCard from '@/components/StatCard.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { dashboardService } from '@/services/endpoints.js';

const StaffDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.staff()
      .then((r) => setData(r.data))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card p-6 skeleton h-40" />;
  if (!data) return <EmptyState title="No data" message="Unable to load dashboard right now." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Staff Dashboard" subtitle="Your assigned work" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Briefcase} label="Assigned Cases" value={data.assignedCases} />
        <StatCard icon={Calendar} label="Upcoming Hearings" value={data.upcomingHearings} />
        <StatCard icon={ClipboardList} label="Pending Tasks" value={data.pendingTasks} />
      </div>
    </div>
  );
};

export default StaffDashboard;
