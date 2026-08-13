import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import Modal from '@/components/Modal.jsx';
import { clientService } from '@/services/endpoints.js';
import { formatDate } from '@/utils/ui.jsx';

const ClientsPage = () => {
  const [items, setItems] = useState([]);
  const [openCreate, setOpenCreate] = useState(false);

  const load = () => clientService.list().then((r) => setItems(r.data || []));
  useEffect(load, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Clients" subtitle="Manage client profiles">
        <button className="btn-primary" onClick={() => setOpenCreate(true)}>+ New Client</button>
      </PageHeader>
      <div className="card overflow-hidden">
        {items.length === 0 ? <EmptyState title="No clients" /> : (
          <table className="table-base">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Occupation</th><th>Joined</th></tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id}>
                  <td className="font-medium">{c.user?.name}</td>
                  <td>{c.user?.email}</td>
                  <td>{c.user?.phone || '—'}</td>
                  <td>{c.occupation || '—'}</td>
                  <td>{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {openCreate && <CreateClientModal onClose={() => setOpenCreate(false)} onCreated={() => { setOpenCreate(false); load(); }} />}
    </div>
  );
};

const CreateClientModal = ({ onClose, onCreated }) => {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    user: { name: '', email: '', password: 'Demo@12345', phone: '' },
    address: '',
    occupation: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await clientService.create(form);
      toast.success('Client added');
      onCreated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Add Client">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><label className="label">Name</label><input className="input" required value={form.user.name} onChange={(e) => setForm({ ...form, user: { ...form.user, name: e.target.value } })} /></div>
        <div><label className="label">Email</label><input type="email" className="input" required value={form.user.email} onChange={(e) => setForm({ ...form, user: { ...form.user, email: e.target.value } })} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.user.phone} onChange={(e) => setForm({ ...form, user: { ...form.user, phone: e.target.value } })} /></div>
        <div><label className="label">Occupation</label><input className="input" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} /></div>
        <div className="md:col-span-2"><label className="label">Address</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
};

export default ClientsPage;
