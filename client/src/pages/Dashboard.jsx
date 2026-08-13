import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext.jsx';
import AdminDashboard from './dashboards/AdminDashboard.jsx';
import LawyerDashboard from './dashboards/LawyerDashboard.jsx';
import StaffDashboard from './dashboards/StaffDashboard.jsx';
import ClientDashboard from './dashboards/ClientDashboard.jsx';

const Dashboard = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'lawyer') return <LawyerDashboard />;
  if (user.role === 'staff') return <StaffDashboard />;
  if (user.role === 'client') return <ClientDashboard />;
  return null;
};

export default Dashboard;
