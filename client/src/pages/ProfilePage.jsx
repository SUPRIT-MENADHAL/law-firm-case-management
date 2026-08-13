import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import { useAuth } from '@/context/AuthContext.jsx';
import { authService } from '@/services/endpoints.js';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const saveProfile = async () => {
    try {
      await authService.updateProfile(form);
      toast.success('Profile updated');
    } catch (e) {
      toast.error('Failed to update profile');
    }
  };

  const changePw = async () => {
    try {
      await authService.changePassword(pw);
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to change password');
    }
  };

  const doLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Profile" subtitle="Your account details" />

      <div className="card p-5 space-y-3">
        <div className="font-semibold">Account</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Email</label><input className="input" disabled value={user?.email || ''} /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="label">Role</label><input className="input capitalize" disabled value={user?.role || ''} /></div>
        </div>
        <div className="flex justify-end"><button className="btn-primary" onClick={saveProfile}>Save profile</button></div>
      </div>

      <div className="card p-5 space-y-3">
        <div className="font-semibold">Change password</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className="label">Current password</label><input type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div><label className="label">New password</label><input type="password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
        </div>
        <div className="flex justify-end"><button className="btn-primary" onClick={changePw}>Update password</button></div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold">Logout</div>
            <p className="text-sm text-ink-500">Sign out of this device.</p>
          </div>
          <button className="btn-secondary" onClick={doLogout}>Logout</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
