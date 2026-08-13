import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Briefcase, Calendar, ClipboardList, FileText, MessageSquare, ScrollText, Sparkles, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/PageHeader.jsx';
import Spinner from '@/components/Spinner.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import { Badge, caseTypeLabel, formatDate, formatDateTime } from '@/utils/ui.jsx';
import {
  caseService,
  documentService,
  hearingService,
  taskService,
  noteService,
  activityService,
  aiService,
} from '@/services/endpoints.js';
import { useAuth } from '@/context/AuthContext.jsx';

const TABS = [
  { key: 'overview', label: 'Overview', icon: Briefcase },
  { key: 'documents', label: 'Documents', icon: FileText },
  { key: 'hearings', label: 'Hearings', icon: Calendar },
  { key: 'tasks', label: 'Tasks', icon: ClipboardList },
  { key: 'notes', label: 'Notes', icon: ScrollText },
  { key: 'ai', label: 'AI Assistant', icon: Sparkles },
  { key: 'activity', label: 'Activity', icon: Activity },
];

const CaseDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [c, setC] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    caseService.get(id)
      .then((r) => setC(r.data))
      .catch((e) => toast.error(e.response?.data?.message || 'Failed to load case'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="card p-6 skeleton h-40" />;
  }
  if (!c) return <EmptyState title="Case not found" message="It may have been removed or you lack access." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${c.caseNumber}`}
        subtitle={c.title}
      >
        <Badge kind="status" value={c.status}>{c.status.replace('_', ' ')}</Badge>
        <Badge kind="priority" value={c.priority}>{c.priority}</Badge>
        <span className="badge bg-ink-100 text-ink-700">{caseTypeLabel[c.caseType]}</span>
      </PageHeader>

      <div className="card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
        <div>
          <div className="text-ink-500 text-xs uppercase">Client</div>
          <div className="font-medium">{c.client?.name || '—'}</div>
        </div>
        <div>
          <div className="text-ink-500 text-xs uppercase">Lawyer</div>
          <div className="font-medium">{c.assignedLawyer?.name || '—'}</div>
        </div>
        <div>
          <div className="text-ink-500 text-xs uppercase">Court</div>
          <div className="font-medium">{c.courtName || '—'}</div>
          <div className="text-xs text-ink-500">{c.courtLocation}</div>
        </div>
        <div>
          <div className="text-ink-500 text-xs uppercase">Next Hearing</div>
          <div className="font-medium">{formatDate(c.nextHearingDate)}</div>
        </div>
      </div>

      <div className="border-b border-ink-200 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-3 py-2 text-sm border-b-2 -mb-px whitespace-nowrap ${
              tab === t.key ? 'border-brand-700 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <Overview c={c} />}
      {tab === 'documents' && <DocumentsTab caseId={c._id} user={user} />}
      {tab === 'hearings' && <HearingsTab caseId={c._id} user={user} />}
      {tab === 'tasks' && <TasksTab caseId={c._id} user={user} />}
      {tab === 'notes' && <NotesTab caseId={c._id} user={user} />}
      {tab === 'ai' && <AITab caseId={c._id} user={user} />}
      {tab === 'activity' && <ActivityTab caseId={c._id} />}
    </div>
  );
};

const Overview = ({ c }) => (
  <div className="card p-5 space-y-3">
    <div>
      <div className="text-ink-500 text-xs uppercase">Description</div>
      <p className="text-sm">{c.description || '—'}</p>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
      <div><div className="text-ink-500 text-xs uppercase">Opposing Party</div>{c.opposingParty || '—'}</div>
      <div><div className="text-ink-500 text-xs uppercase">Opposing Lawyer</div>{c.opposingLawyer || '—'}</div>
      <div><div className="text-ink-500 text-xs uppercase">Judge</div>{c.judgeName || '—'}</div>
      <div><div className="text-ink-500 text-xs uppercase">Filing Date</div>{formatDate(c.filingDate)}</div>
      <div><div className="text-ink-500 text-xs uppercase">Tags</div>{(c.tags || []).join(', ') || '—'}</div>
      <div><div className="text-ink-500 text-xs uppercase">Staff</div>{(c.assignedStaff || []).map((s) => s.name).join(', ') || '—'}</div>
    </div>
  </div>
);

const DocumentsTab = ({ caseId, user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = () => {
    setLoading(true);
    documentService.listForCase(caseId)
      .then((r) => setItems(r.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(refresh, [caseId]);

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await documentService.upload(caseId, file, 'internal');
      toast.success('Uploaded');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const canUpload = user && ['admin', 'lawyer', 'staff'].includes(user.role);

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">Documents</div>
        {canUpload && (
          <label className="btn-primary cursor-pointer">
            <input type="file" hidden onChange={onUpload} disabled={uploading} />
            {uploading ? 'Uploading…' : 'Upload'}
          </label>
        )}
      </div>
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState title="No documents yet" /> : (
        <ul className="divide-y divide-ink-100">
          {items.map((d) => (
            <li key={d._id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <a href={d.fileUrl} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">{d.originalName}</a>
                <div className="text-xs text-ink-500">{(d.fileSize / 1024).toFixed(1)} KB · {d.fileType} · {d.visibility}</div>
                {d.aiSummary && (
                  <details className="text-xs mt-1">
                    <summary className="cursor-pointer text-ink-500">AI summary</summary>
                    <pre className="whitespace-pre-wrap text-ink-700 mt-1">{d.aiSummary}</pre>
                  </details>
                )}
              </div>
              <div className="text-xs text-ink-500">{formatDate(d.createdAt)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const HearingsTab = ({ caseId, user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hearingService.forCase(caseId).then((r) => setItems(r.data || [])).finally(() => setLoading(false));
  }, [caseId]);

  return (
    <div className="card p-4">
      <div className="font-semibold mb-3">Hearings</div>
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState title="No hearings scheduled" /> : (
        <ul className="divide-y divide-ink-100">
          {items.map((h) => (
            <li key={h._id} className="py-3 flex justify-between">
              <div>
                <div className="font-medium">{h.purpose || 'Hearing'}</div>
                <div className="text-xs text-ink-500">{h.court} · {h.judge}</div>
              </div>
              <div className="text-sm text-ink-700">{formatDateTime(h.date)} · {h.time}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const TasksTab = ({ caseId, user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskService.list({ case: caseId }).then((r) => setItems(r.data || [])).finally(() => setLoading(false));
  }, [caseId]);

  return (
    <div className="card p-4">
      <div className="font-semibold mb-3">Tasks</div>
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState title="No tasks" /> : (
        <table className="table-base">
          <thead><tr><th>Title</th><th>Assigned</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {items.map((t) => (
              <tr key={t._id}>
                <td>{t.title}<div className="text-xs text-ink-500">{t.description}</div></td>
                <td>{t.assignedTo?.name || '—'}</td>
                <td>{formatDate(t.dueDate)}</td>
                <td><Badge kind="priority" value={t.priority}>{t.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const NotesTab = ({ caseId, user }) => {
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [visibility, setVisibility] = useState('internal');
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    noteService.forCase(caseId).then((r) => setItems(r.data || [])).finally(() => setLoading(false));
  };
  useEffect(refresh, [caseId]);

  const submit = async () => {
    if (!text.trim()) return;
    try {
      await noteService.create({ case: caseId, content: text, visibility });
      setText('');
      refresh();
      toast.success('Note added');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to add note');
    }
  };

  const canCreate = user && (user.role === 'admin' || user.role === 'lawyer');

  return (
    <div className="card p-4">
      <div className="font-semibold mb-3">Notes</div>
      {canCreate && (
        <div className="mb-4 space-y-2">
          <textarea className="input min-h-[80px]" placeholder="Write a case note…" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex items-center gap-2">
            <select className="input max-w-xs" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
              <option value="internal">Internal (firm only)</option>
              <option value="client_visible">Client visible</option>
            </select>
            <button className="btn-primary" onClick={submit}>Add note</button>
          </div>
        </div>
      )}
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState title="No notes" /> : (
        <ul className="space-y-3">
          {items.map((n) => (
            <li key={n._id} className="border border-ink-200 rounded-md p-3">
              <div className="text-xs text-ink-500 mb-1">
                {n.author?.name || '—'} · {formatDateTime(n.createdAt)} · <span className="font-medium">{n.visibility}</span>
              </div>
              <div className="whitespace-pre-wrap text-sm">{n.content}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const AITab = ({ caseId, user }) => {
  const [available, setAvailable] = useState(null);
  const [question, setQuestion] = useState('');
  const [chat, setChat] = useState([]);
  const [askLoading, setAskLoading] = useState(false);

  useEffect(() => {
    aiService.status().then((r) => setAvailable(r.data.configured)).catch(() => setAvailable(false));
  }, []);

  const ask = async () => {
    if (!question.trim()) return;
    const userMsg = { role: 'user', content: question };
    setChat((c) => [...c, userMsg]);
    setQuestion('');
    setAskLoading(true);
    try {
      const res = await aiService.askCase(caseId, userMsg.content);
      setChat((c) => [...c, { role: 'ai', content: res.data?.answer || res.data?.message || res.message || 'No response from AI' }]);
    } catch (e) {
      setChat((c) => [...c, { role: 'ai', content: e.response?.data?.message || 'Failed' }]);
    } finally {
      setAskLoading(false);
    }
  };

  if (available === false) {
    return (
      <div className="card p-4">
        <div className="font-semibold mb-1">AI Assistant</div>
        <p className="text-sm text-ink-500">AI features are currently unavailable. Please configure the AI service.</p>
      </div>
    );
  }

  return (
    <div className="card p-4 space-y-3">
      <div className="font-semibold">AI Assistant</div>
      <p className="text-xs text-ink-500">
        Ask questions about this case. The assistant uses only the documents attached to this case and clearly marks when information is not available.
      </p>
      <div className="border border-ink-200 rounded-md p-3 max-h-80 overflow-y-auto scrollbar-thin space-y-2">
        {chat.length === 0 && <div className="text-sm text-ink-500">No questions yet.</div>}
        {chat.map((m, i) => (
          <div key={i} className={`text-sm ${m.role === 'user' ? 'text-ink-900' : 'bg-ink-100 rounded-md p-2'}`}>
            <div className="text-xs text-ink-500 mb-1">{m.role === 'user' ? 'You' : 'AI'}</div>
            <div className="whitespace-pre-wrap">{m.content}</div>
          </div>
        ))}
        {askLoading && <div className="text-sm text-ink-500">AI is thinking…</div>}
      </div>
      <div className="flex gap-2">
        <input className="input" placeholder="e.g. What are the important dates in this case?" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} />
        <button className="btn-primary" disabled={askLoading} onClick={ask}>Ask</button>
      </div>
    </div>
  );
};

const ActivityTab = ({ caseId }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    activityService.forCase(caseId).then((r) => setItems(r.data || [])).finally(() => setLoading(false));
  }, [caseId]);

  return (
    <div className="card p-4">
      <div className="font-semibold mb-3">Activity</div>
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState title="No activity yet" /> : (
        <ul className="space-y-2">
          {items.map((a) => (
            <li key={a._id} className="flex justify-between border-b border-ink-100 pb-2 last:border-0">
              <div>
                <div className="text-sm">{a.description}</div>
                <div className="text-xs text-ink-500">{a.user?.name || '—'} · {a.action}</div>
              </div>
              <div className="text-xs text-ink-500">{formatDateTime(a.timestamp || a.createdAt)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CaseDetailsPage;
