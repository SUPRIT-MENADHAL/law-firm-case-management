const PageHeader = ({ title, subtitle, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="text-ink-500 mt-1 text-sm">{subtitle}</p>}
    </div>
    <div className="flex gap-2">{children}</div>
  </div>
);

export default PageHeader;
