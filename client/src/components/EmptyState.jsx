const EmptyState = ({ title, message, action }) => (
  <div className="card p-10 text-center">
    <div className="text-lg font-semibold">{title}</div>
    {message && <p className="text-ink-500 mt-1 text-sm">{message}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
