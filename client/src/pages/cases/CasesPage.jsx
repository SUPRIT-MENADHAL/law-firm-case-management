import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import Spinner from '@/components/Spinner.jsx';
import { Badge, caseTypeLabel, formatDate } from '@/utils/ui.jsx';
import { caseService, lawyerService, clientService } from '@/services/endpoints.js';
import { useAuth } from '@/context/AuthContext.jsx';
import Modal from '@/components/Modal.jsx';

const CASE_TYPES = ['civil', 'criminal', 'family', 'property', 'corporate', 'employment', 'contract', 'intellectual_property', 'other'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const STATUSES = ['open', 'in_progress', 'hearing_scheduled', 'judgment_pending', 'closed', 'cancelled'];

const CasesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');
  const [filters, setFilters] = useState({
    status: params.get('status') || '',
    caseType: params.get('caseType') || '',
    priority: params.get('priority') || '',
  });
  const [openCreate, setOpenCreate] = useState(false);

  const canCreate = user?.role === 'admin' || user?.role === 'lawyer';

  const fetchCases = async (p = 1) => {
    setLoading(true);
    try {
      const res = await caseService.list({ page: p, limit: 12, search, ...filters });
      setItems(res.data.items);
      setPage(res.data.page);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (e) {
      toast.error('Failed to load cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setTimeout(() => fetchCases(1), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters.status, filters.caseType, filters.priority]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    Object.entries(filters).forEach(([k, v]) => v && next.set(k, v));
    setParams(next, { replace: true });
  }, [search, filters, setParams]);

  return (
    <div className="space-y-6">
      <PageHeader title="Cases" subtitle={`${total} total`}>
        {canCreate && (
          <button className="btn-primary" onClick={() => setOpenCreate(true)}>
            <Plus className="w-4 h-4" /> New Case
          </button>
        )}
      </PageHeader>

      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              className="input pl-9"
              placeholder="Search by case number, title, court…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <select className="input" value={filters.caseType} onChange={(e) => setFilters({ ...filters, caseType: e.target.value })}>
            <option value="">All types</option>
            {CASE_TYPES.map((s) => <option key={s} value={s}>{caseTypeLabel[s]}</option>)}
          </select>
          <select className="input" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All priorities</option>
            {PRIORITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 flex justify-center"><Spinner size="h-6 w-6" /></div>
        ) : items.length === 0 ? (
          <EmptyState title="No cases" message="Try adjusting filters or create a new case." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Client</th>
                  <th>Lawyer</th>
                  <th>Next Hearing</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => {
                  const detailsPath =
                    user?.role === 'admin' ? `/admin/cases/${c._id}`
                    : user?.role === 'lawyer' ? `/lawyer/cases/${c._id}`
                    : user?.role === 'staff' ? `/staff/cases/${c._id}`
                    : `/client/cases/${c._id}`;
                  return (
                    <tr key={c._id} className="hover:bg-ink-50">
                      <td>
                        <Link to={detailsPath} className="text-brand-700 hover:underline font-medium">{c.caseNumber}</Link>
                        <div className="text-xs text-ink-500 line-clamp-1">{c.title}</div>
                      </td>
                      <td className="capitalize">{caseTypeLabel[c.caseType] || c.caseType}</td>
                      <td><Badge kind="status" value={c.status}>{c.status.replace('_', ' ')}</Badge></td>
                      <td><Badge kind="priority" value={c.priority}>{c.priority}</Badge></td>
                      <td>{c.client?.name || '—'}</td>
                      <td>{c.assignedLawyer?.name || '—'}</td>
                      <td>{formatDate(c.nextHearingDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={page} pages={pages} onPage={fetchCases} />

      {openCreate && <CreateCaseModal onClose={() => setOpenCreate(false)} onCreated={() => { setOpenCreate(false); fetchCases(1); }} />}
    </div>
  );
};

const Pagination = ({ page, pages, onPage }) => {
  if (pages <= 1) return null;
  const arr = [];
  for (let i = 1; i <= pages; i += 1) arr.push(i);
  return (
    <div className="flex items-center justify-end gap-2">
      {arr.map((p) => (
        <button
          key={p}
          className={`px-3 py-1 rounded-md text-sm ${p === page ? 'bg-brand-700 text-white' : 'bg-white border border-ink-300 hover:bg-ink-100'}`}
          onClick={() => onPage(p)}
        >
          {p}
        </button>
      ))}
    </div>
  );
};

const CreateCaseModal = ({ onClose, onCreated }) => {
  const [submitting, setSubmitting] = useState(false);
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    caseType: 'civil',
    priority: 'medium',
    client: '',
    assignedLawyer: '',
    courtName: '',
    courtLocation: '',
    judgeName: '',
    filingDate: '',
    nextHearingDate: '',
    opposingParty: '',
    opposingLawyer: '',
  });

  useEffect(() => {
    clientService.list().then((r) => setClients(r.data || [])).catch(() => setClients([]));
    lawyerService.list().then((r) => setLawyers(r.data || [])).catch(() => setLawyers([]));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (!payload.client) throw new Error('Please choose a client');
      if (payload.filingDate) payload.filingDate = new Date(payload.filingDate).toISOString();
      if (payload.nextHearingDate) payload.nextHearingDate = new Date(payload.nextHearingDate).toISOString();
      if (!payload.assignedLawyer) delete payload.assignedLawyer;
      await caseService.create(payload);
      toast.success('Case created');
      onCreated();
    } catch (err) {
      toast.error(err.message || err.response?.data?.message || 'Failed to create case');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="New Case">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2">
          <label className="label">Title</label>
          <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="label">Description</label>
          <textarea className="input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="label">Client</label>
          <select className="input" required value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}>
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c._id} value={c.user?._id || c._id}>{c.user?.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Assigned Lawyer</label>
          <select className="input" value={form.assignedLawyer} onChange={(e) => setForm({ ...form, assignedLawyer: e.target.value })}>
            <option value="">Unassigned</option>
            {lawyers.map((l) => (
              <option key={l._id} value={l.user?._id || l._id}>{l.user?.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Case Type</label>
          <select className="input" value={form.caseType} onChange={(e) => setForm({ ...form, caseType: e.target.value })}>
            {CASE_TYPES.map((t) => <option key={t} value={t}>{caseTypeLabel[t]}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            {PRIORITIES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Court Name</label>
          <input className="input" value={form.courtName} onChange={(e) => setForm({ ...form, courtName: e.target.value })} />
        </div>
        <div>
          <label className="label">Court Location</label>
          <input className="input" value={form.courtLocation} onChange={(e) => setForm({ ...form, courtLocation: e.target.value })} />
        </div>
        <div>
          <label className="label">Judge Name</label>
          <input className="input" value={form.judgeName} onChange={(e) => setForm({ ...form, judgeName: e.target.value })} />
        </div>
        <div>
          <label className="label">Filing Date</label>
          <input type="date" className="input" value={form.filingDate} onChange={(e) => setForm({ ...form, filingDate: e.target.value })} />
        </div>
        <div>
          <label className="label">Next Hearing Date</label>
          <input type="date" className="input" value={form.nextHearingDate} onChange={(e) => setForm({ ...form, nextHearingDate: e.target.value })} />
        </div>
        <div>
          <label className="label">Opposing Party</label>
          <input className="input" value={form.opposingParty} onChange={(e) => setForm({ ...form, opposingParty: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="label">Opposing Lawyer</label>
          <input className="input" value={form.opposingLawyer} onChange={(e) => setForm({ ...form, opposingLawyer: e.target.value })} />
        </div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create case'}</button>
        </div>
      </form>
    </Modal>
  );
};

export default CasesPage;
