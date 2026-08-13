const Spinner = ({ size = 'h-4 w-4' }) => (
  <span className={`inline-block ${size} border-2 border-ink-300 border-t-brand-700 rounded-full animate-spin`} />
);

export default Spinner;
