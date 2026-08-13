import { clsx } from 'clsx';

const StatCard = ({ icon: Icon, label, value, hint }) => (
  <div className="card p-4 flex items-start gap-3">
    <div className="w-10 h-10 rounded-lg bg-brand-700/10 text-brand-700 grid place-items-center">
      {Icon ? <Icon className="w-5 h-5" /> : null}
    </div>
    <div className="min-w-0">
      <div className="text-xs text-ink-500 uppercase tracking-wide">{label}</div>
      <div className="text-2xl font-semibold text-ink-900">{value}</div>
      {hint && <div className="text-xs text-ink-500 mt-1">{hint}</div>}
    </div>
  </div>
);

export default StatCard;
