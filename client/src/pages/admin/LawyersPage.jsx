import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import Modal from '@/components/Modal.jsx';
import { lawyerService } from '@/services/endpoints.js';

const LawyersPage = () => {
  const [items, setItems] = useState([]);
  const [openCreate, setOpenCreate] = useState(false);

  const load = () => {
    lawyerService.list().then((r) => setItems(r.data || [])).catch(() => setItems([]));
  };
  useEffect(load, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Lawyers" subtitle="Members of the bar">
        <button className="btn-primary" onClick={() => setOpenCreate(true)}>+ New Lawyer</button>
      </PageHeader>
      <div className="card overflow-hidden">
        {items.length === 0 ? <EmptyState title="No lawyers" /> : (
          <table className="table-base">
            <thead><tr><th>Name</th><th>Email</th><th>Bar No.</th><th>Specialization</th><th>Experience</th><th>Status</th></tr></thead>
            <tbody>
              {items.map((l) => (
                <tr key={l._id}>
                  <td className="font-medium">{l.user?.name}</td>
                  <td>{l.user?.email}</td>
                  <td>{l.barRegistrationNumber}</td>
                  <td>{(l.specialization || []).join(', ')}</td>
                  <td>{l.experience} yrs</td>
                  <td><span className="badge bg-ink-100 text-ink-700">{l.availabilityStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {openCreate && <CreateLawyerModal onClose={() => setOpenCreate(false)} onCreated={() => { setOpenCreate(false); load(); }} />}
    </div>
  );
};

const CreateLawyerModal = ({ onClose, onCreated }) => {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    user: { name: '', email: '', password: 'Demo@12345', phone: '' },
    barRegistrationNumber: '',
    specialization: 'civil',
    experience: 0,
    officeLocation: '',
    bio: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await lawyerService.create({ ...form, specialization: form.specialization.split(',').map((s) => s.trim()).filter(Boolean) });
      toast.success('Lawyer added');
      onCreated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Add Lawyer">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><label className="label">Name</label><input className="input" required value={form.user.name} onChange={(e) => setForm({ ...form, user: { ...form.user, name: e.target.value } })} /></div>
        <div><label className="label">Email</label><input type="email" className="input" required value={form.user.email} onChange={(e) => setForm({ ...form, user: { ...form.user, email: e.target.value } })} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.user.phone} onChange={(e) => setForm({ ...form, user: { ...form.user, phone: e.target.value } })} /></div>
        <div><label className="label">Bar Registration No.</label><input className="input" required value={form.barRegistrationNumber} onChange={(e) => setForm({ ...form, barRegistrationNumber: e.target.value })} /></div>
        <div><label className="label">Specialization (comma separated)</label><input className="input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></div>
        <div><label className="label">Experience (years)</label><input type="number" min="0" className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} /></div>
        <div className="md:col-span-2"><label className="label">Office Location</label><input className="input" value={form.officeLocation} onChange={(e) => setForm({ ...form, officeLocation: e.target.value })} /></div>
        <div className="md:col-span-2"><label className="label">Bio</label><textarea className="input min-h-[80px]" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
};

export default LawyersPage;
