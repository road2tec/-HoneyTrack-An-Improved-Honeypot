export function SeverityBadge({ severity }) {
  const styles = {
    High: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        styles[severity] || 'bg-slate-500/15 text-slate-300 border-slate-500/30'
      }`}
    >
      {severity}
    </span>
  );
}

export function ServiceBadge({ service }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono uppercase bg-accent-500/15 text-accent-300 border border-accent-500/30">
      {service}
    </span>
  );
}
