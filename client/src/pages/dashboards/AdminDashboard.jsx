import { useEffect, useState } from 'react';
import { Briefcase, Calendar, Users, Gavel, ClipboardList, Scale, UserCog } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import PageHeader from '@/components/PageHeader.jsx';
import StatCard from '@/components/StatCard.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { dashboardService } from '@/services/endpoints.js';

const COLORS = ['#1e3a8a', '#0d9488', '#7c3aed', '#ea580c', '#dc2626', '#0ea5e9', '#65a30d', '#9333ea', '#0891b2'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.admin()
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Admin Dashboard" subtitle="Operational overview of the firm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 h-24 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <EmptyState title="No data" message="Unable to load dashboard right now." />;
  }

  const { counts, charts } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" subtitle="Operational overview of the firm" />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={Users} label="Total Users" value={counts.users} />
        <StatCard icon={Scale} label="Lawyers" value={counts.lawyers} />
        <StatCard icon={UserCog} label="Staff" value={counts.staff} />
        <StatCard icon={Briefcase} label="Total Cases" value={counts.totalCases} />
        <StatCard icon={Gavel} label="Active Cases" value={counts.activeCases} />
        <StatCard icon={Calendar} label="Upcoming Hearings" value={counts.upcomingHearings} />
        <StatCard icon={ClipboardList} label="Pending Tasks" value={counts.pendingTasks} />
        <StatCard icon={Briefcase} label="Clients" value={counts.clients} />
        <StatCard icon={Briefcase} label="Closed Cases" value={counts.closedCases} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="font-semibold mb-3">Cases by Status</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={charts.byStatus.map((s) => ({ name: s._id.replace('_', ' '), count: s.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Cases by Type</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={charts.byType.map((s) => ({ name: s._id, value: s.count }))} dataKey="value" nameKey="name" outerRadius={100} label>
                  {charts.byType.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Cases by Priority</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={charts.byPriority.map((s) => ({ name: s._id, count: s.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Cases per Lawyer</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={charts.byLawyer.map((s) => ({ name: s.name || '—', count: s.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="font-semibold mb-3">Monthly Case Creation (last 12 months)</div>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={charts.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1e40af" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
