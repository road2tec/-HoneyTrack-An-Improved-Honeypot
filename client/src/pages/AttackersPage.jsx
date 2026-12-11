import { useEffect, useState } from 'react';
import { ShieldAlert, Repeat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ServiceBadge } from '../components/SeverityBadge';

export function AttackersPage() {
  const { authFetch } = useAuth();
  const [attackers, setAttackers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/attackers')
      .then((res) => res.json())
      .then((data) => setAttackers(data.attackers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authFetch]);

  return (
    <div className="space-y-5 min-w-0">
      <div>
        <h1 className="text-lg font-bold text-ink">Attacker Profiles</h1>
        <p className="text-xs text-ink-muted">
          Per-IP tracking across all decoy services. IPs with 3+ sessions trigger Rule R5 (Repeat Offender).
        </p>
      </div>

      <div className="rounded-2xl bg-surface border border-border-subtle overflow-hidden min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-elevated/50 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="py-3 px-4">Source IP</th>
                <th className="py-3 px-4">Total Sessions</th>
                <th className="py-3 px-4">Highest Score</th>
                <th className="py-3 px-4">Services Targeted</th>
                <th className="py-3 px-4">Rules Triggered</th>
                <th className="py-3 px-4">Last Seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    Loading attacker profiles...
                  </td>
                </tr>
              ) : (
                attackers.map((a) => (
                  <tr key={a._id} className="hover:bg-surface-elevated/40">
                    <td className="py-3 px-4 font-mono text-ink flex items-center gap-2">
                      <span>{a.srcIp}</span>
                      {a.totalEvents >= 3 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-300 border border-brand-500/30 text-[10px]">
                          <Repeat className="w-3 h-3" /> R5
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-soft">{a.totalEvents}</td>
                    <td className="py-3 px-4 font-mono font-bold text-brand-300">
                      <span className="inline-flex items-center gap-1">
                        {a.highestScore >= 70 && <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />}
                        {a.highestScore}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(a.servicesTargeted || []).map((s) => (
                          <ServiceBadge key={s} service={s} />
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-muted">
                      {(a.rulesTriggered || []).join(', ') || '—'}
                    </td>
                    <td className="py-3 px-4 text-ink-muted whitespace-nowrap">
                      {new Date(a.lastSeen).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
