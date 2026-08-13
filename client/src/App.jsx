import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { ProtectedRoute, RoleProtectedRoute } from './hooks/ProtectedRoute.jsx';

import UsersPage from './pages/admin/UsersPage.jsx';
import LawyersPage from './pages/admin/LawyersPage.jsx';
import ClientsPage from './pages/admin/ClientsPage.jsx';
import AuditLogsPage from './pages/admin/AuditLogsPage.jsx';

import CasesPage from './pages/cases/CasesPage.jsx';
import CaseDetailsPage from './pages/cases/CaseDetailsPage.jsx';
import HearingsPage, { TasksPage } from './pages/lawyer/HearingsAndTasksPages.jsx';

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route
      element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<ProfilePage />} />

      {/* Admin */}
      <Route path="/admin/users" element={<RoleProtectedRoute allowedRoles={['admin']}><UsersPage /></RoleProtectedRoute>} />
      <Route path="/admin/lawyers" element={<RoleProtectedRoute allowedRoles={['admin']}><LawyersPage /></RoleProtectedRoute>} />
      <Route path="/admin/clients" element={<RoleProtectedRoute allowedRoles={['admin']}><ClientsPage /></RoleProtectedRoute>} />
      <Route path="/admin/cases" element={<RoleProtectedRoute allowedRoles={['admin']}><CasesPage /></RoleProtectedRoute>} />
      <Route path="/admin/cases/:id" element={<RoleProtectedRoute allowedRoles={['admin']}><CaseDetailsPage /></RoleProtectedRoute>} />
      <Route path="/admin/audit-logs" element={<RoleProtectedRoute allowedRoles={['admin']}><AuditLogsPage /></RoleProtectedRoute>} />

      {/* Lawyer */}
      <Route path="/lawyer/cases" element={<RoleProtectedRoute allowedRoles={['admin', 'lawyer']}><CasesPage /></RoleProtectedRoute>} />
      <Route path="/lawyer/cases/:id" element={<RoleProtectedRoute allowedRoles={['admin', 'lawyer']}><CaseDetailsPage /></RoleProtectedRoute>} />
      <Route path="/lawyer/hearings" element={<RoleProtectedRoute allowedRoles={['admin', 'lawyer']}><HearingsPage /></RoleProtectedRoute>} />
      <Route path="/lawyer/tasks" element={<RoleProtectedRoute allowedRoles={['admin', 'lawyer']}><TasksPage /></RoleProtectedRoute>} />

      {/* Staff */}
      <Route path="/staff/cases" element={<RoleProtectedRoute allowedRoles={['admin', 'staff']}><CasesPage /></RoleProtectedRoute>} />
      <Route path="/staff/cases/:id" element={<RoleProtectedRoute allowedRoles={['admin', 'staff']}><CaseDetailsPage /></RoleProtectedRoute>} />
      <Route path="/staff/hearings" element={<RoleProtectedRoute allowedRoles={['admin', 'staff']}><HearingsPage /></RoleProtectedRoute>} />
      <Route path="/staff/tasks" element={<RoleProtectedRoute allowedRoles={['admin', 'staff']}><TasksPage /></RoleProtectedRoute>} />

      {/* Client */}
      <Route path="/client/cases" element={<RoleProtectedRoute allowedRoles={['admin', 'client']}><CasesPage /></RoleProtectedRoute>} />
      <Route path="/client/cases/:id" element={<RoleProtectedRoute allowedRoles={['admin', 'client']}><CaseDetailsPage /></RoleProtectedRoute>} />
    </Route>

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default App;
