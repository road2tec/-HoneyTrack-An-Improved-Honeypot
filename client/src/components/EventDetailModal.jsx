import { X, ShieldAlert, Terminal, Globe, KeyRound } from 'lucide-react';
import { SeverityBadge, ServiceBadge } from './SeverityBadge';

const RULE_DESCRIPTIONS = {
  R1: 'Brute Force (>= 5 failed logins in 60 s)',
  R2: 'Port Scan (>= 10 distinct ports in 60 s)',
  R3: 'Malicious Command (wget, curl, chmod +x, rm -rf)',
  R4: 'Web Attack (SQLi, XSS, or ../ traversal)',
  R5: 'Repeat Offender (>= 3 prior sessions)',
};

export function EventDetailModal({ event, onClose }) {
  if (!event) return null;

  const factors = event.factors || { F: 0, S: 0, P: 0, B: 0 };
  const rows = [
    { label: 'Frequency (F)', weight: '0.30', value: factors.F, contrib: Math.round(100 * 0.3 * factors.F) },
    { label: 'Rule Severity (S)', weight: '0.30', value: factors.S, contrib: Math.round(100 * 0.3 * factors.S) },
    { label: 'Port Weight (P)', weight: '0.20', value: factors.P, contrib: Math.round(100 * 0.2 * factors.P) },
    { label: 'Behavior History (B)', weight: '0.20', value: factors.B, contrib: Math.round(100 * 0.2 * factors.B) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Event Score Breakdown"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-surface border border-border-muted shadow-2xl p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-semibold text-ink font-mono">{event.srcIp}</h3>
              <ServiceBadge service={event.service} />
              <SeverityBadge severity={event.severity} />
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Port {event.srcPort || '—'} → {event.dstPort} • {new Date(event.timestamp).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail modal"
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-elevated btn-press"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Threat Score Explainability (Goal G5) */}
        <div className="rounded-xl bg-surface-elevated/70 border border-border-subtle p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-brand-400" />
              Threat Score Breakdown
            </span>
            <span className="text-xl font-bold font-mono text-brand-300">
              {event.score} <span className="text-xs font-normal text-ink-muted">/ 100</span>
            </span>
          </div>
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-5 text-ink-soft">{r.label}</span>
                <span className="col-span-2 font-mono text-ink-muted">w={r.weight}</span>
                <div className="col-span-3 h-2 rounded-full bg-bg overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400"
                    style={{ width: `${Math.min(100, r.value * 100)}%` }}
                  />
                </div>
                <span className="col-span-2 text-right font-mono text-ink">
                  +{r.contrib}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-mono text-ink-muted pt-1 border-t border-border-subtle">
            T = round(100 × (0.3F + 0.3S + 0.2P + 0.2B)) • Alert threshold τ = 70
          </p>
        </div>

        {/* Matched Rules */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Matched Rules</h4>
          {event.rules && event.rules.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {event.rules.map((r) => (
                <div key={r} className="rounded-lg bg-bg/70 border border-border-subtle px-3 py-2 text-xs">
                  <span className="font-mono font-semibold text-brand-300 mr-2">{r}</span>
                  <span className="text-ink-soft">{RULE_DESCRIPTIONS[r] || r}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-muted">No attack rule matched (baseline probe).</p>
          )}
        </div>

        {/* Payload Details */}
        {event.credentials?.length > 0 && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-brand-400" /> Captured Credentials ({event.credentials.length})
            </h4>
            <div className="rounded-lg bg-bg p-3 font-mono text-xs text-ink-soft max-h-28 overflow-y-auto space-y-1">
              {event.credentials.slice(0, 10).map((c, idx) => (
                <div key={idx}>
                  {c.username}:{c.password}
                </div>
              ))}
            </div>
          </div>
        )}

        {event.commands?.length > 0 && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-accent-400" /> Commands Sent
            </h4>
            <div className="rounded-lg bg-bg p-3 font-mono text-xs text-rose-300 space-y-1">
              {event.commands.map((cmd, idx) => (
                <div key={idx} className="break-all">$ {cmd}</div>
              ))}
            </div>
          </div>
        )}

        {event.http && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-accent-400" /> HTTP Request
            </h4>
            <div className="rounded-lg bg-bg p-3 font-mono text-xs text-ink-soft space-y-1 break-all">
              <div>{event.http.method} {event.http.path}</div>
              {event.http.body && <div className="text-amber-300">{event.http.body}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
