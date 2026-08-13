import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import Modal from '@/components/Modal.jsx';
import { userService } from '@/services/endpoints.js';
import { formatDate, initials } from '@/utils/ui.jsx';

const ROLES = ['admin', 'lawyer', 'staff', 'client'];

const UsersPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [openCreate, setOpenCreate] = useState(false);

  const load = () => {
    setLoading(true);
    userService.list({ role: role || undefined, search: search || undefined, limit: 50 })
      .then((r) => setItems(r.data.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const id = setTimeout(load, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, search]);

  const toggleStatus = async (u) => {
    try {
      await userService.setStatus(u._id, !u.isActive);
      toast.success(u.isActive ? 'User deactivated' : 'User activated');
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const remove = async (u) => {
    if (!confirm(`Delete ${u.email}?`)) return;
    try {
      await userService.remove(u._id);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Manage firm users">
        <button className="btn-primary" onClick={() => setOpenCreate(true)}>+ New User</button>
      </PageHeader>

      <div className="card p-4 flex gap-3 flex-wrap">
        <input className="input max-w-xs" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title="No users" />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th /></tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-700 text-white text-xs font-semibold grid place-items-center">{initials(u.name)}</div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td className="capitalize">{u.role}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {u.isActive ? 'active' : 'inactive'}
                      </span>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="text-right">
                      <button className="btn-ghost text-sm" onClick={() => toggleStatus(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                      <button className="btn-ghost text-sm text-rose-600" onClick={() => remove(u)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openCreate && <CreateUserModal onClose={() => setOpenCreate(false)} onCreated={() => { setOpenCreate(false); load(); }} />}
    </div>
  );
};

const CreateUserModal = ({ onClose, onCreated }) => {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: 'Demo@12345', role: 'lawyer', phone: '' });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await userService.create(form);
      toast.success('User created');
      onCreated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="New User">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2"><label className="label">Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Email</label><input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label">Password</label><input type="text" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <div><label className="label">Role</label>
          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  );
};

export default UsersPage;
