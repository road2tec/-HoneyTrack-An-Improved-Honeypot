import { useCallback, useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ServiceBadge } from '../components/SeverityBadge';

export function AlertsPage() {
  const { authFetch } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    try {
      const res = await authFetch('/api/alerts');
      const data = await res.json();
      setAlerts(data.alerts || []);
    } catch {
      // handled by authFetch
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const acknowledge = async (id) => {
    const res = await authFetch(`/api/alerts/${id}`, { method: 'PATCH' });
    if (res.ok) {
      const data = await res.json();
      setAlerts((prev) => prev.map((a) => (a._id === id ? data.alert : a)));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-lg font-bold text-ink">High-Severity Alerts (T ≥ 70)</h1>
          <p className="text-xs text-ink-muted">
            Grouped per source IP within a 10-minute window to prevent notification flooding.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {loading ? (
          <div className="rounded-2xl bg-surface border border-border-subtle p-8 text-center text-sm text-ink-muted">
            Loading alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-border-subtle p-8 text-center text-sm text-ink-muted">
            No high-severity alerts recorded.
          </div>
        ) : (
          alerts.map((al) => (
            <div
              key={al._id}
              className={`rounded-2xl bg-surface border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                al.acknowledged ? 'border-border-subtle opacity-80' : 'border-rose-500/40'
              }`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <BellRing className={`w-4 h-4 ${al.acknowledged ? 'text-ink-muted' : 'text-rose-400'}`} />
                  <span className="font-mono font-semibold text-sm text-ink">{al.srcIp}</span>
                  <ServiceBadge service={al.service} />
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/35">
                    Score {al.score}/100
                  </span>
                </div>
                <p className="text-xs text-ink-soft">
                  Rules: <span className="font-mono text-brand-300">{(al.rules || []).join(', ') || '—'}</span> •
                  Events grouped: <span className="font-mono">{al.eventCount || 1}</span>
                </p>
                <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Last triggered {new Date(al.lastTriggeredAt).toLocaleString()}
                </p>
              </div>

              <div className="shrink-0">
                {al.acknowledged ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => acknowledge(al._id)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-brand-400 to-brand-500 text-slate-950 hover:from-brand-300 hover:to-brand-400 btn-press"
                  >
                    Acknowledge Alert
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
