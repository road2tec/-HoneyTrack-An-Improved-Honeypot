import { Hexagon, ShieldAlert } from 'lucide-react';

export function Logo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-slate-950 shadow-glow`}
      >
        <Hexagon className="w-5 h-5 stroke-[2.2]" />
        <ShieldAlert className="w-2.5 h-2.5 absolute text-slate-950 stroke-[2.5]" />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="font-bold tracking-tight text-ink text-base">HoneyTrack</span>
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-300 border border-brand-500/30">
            SOC
          </span>
        </div>
        {showTagline && (
          <p className="text-[11px] text-ink-muted">Low-Interaction Honeypot</p>
        )}
      </div>
    </div>
  );
}
