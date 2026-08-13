import { clsx } from 'clsx';

export const statusBadge = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  hearing_scheduled: 'bg-purple-100 text-purple-700',
  judgment_pending: 'bg-indigo-100 text-indigo-700',
  closed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

export const priorityBadge = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-sky-100 text-sky-700',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-rose-100 text-rose-700',
};

export const caseTypeLabel = {
  civil: 'Civil',
  criminal: 'Criminal',
  family: 'Family',
  property: 'Property',
  corporate: 'Corporate',
  employment: 'Employment',
  contract: 'Contract',
  intellectual_property: 'Intellectual Property',
  other: 'Other',
};

export const Badge = ({ children, kind = 'status', value }) => {
  const palette = kind === 'priority' ? priorityBadge : statusBadge;
  const cls = palette[value] || 'bg-ink-100 text-ink-700';
  return <span className={clsx('badge', cls)}>{children}</span>;
};

export const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join('');
};

export const formatDate = (d) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return '—';
  }
};

export const formatDateTime = (d) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString();
  } catch {
    return '—';
  }
};
