import { useCallback, useEffect, useState } from 'react';
import { Search, Filter, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge, ServiceBadge } from '../components/SeverityBadge';
import { EventDetailModal } from '../components/EventDetailModal';

export function EventsPage() {
  const { authFetch } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [service, setService] = useState('');
  const [severity, setSeverity] = useState('');
  const [selected, setSelected] = useState(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (service) params.set('service', service);
      if (severity) params.set('severity', severity);
      const res = await authFetch(`/api/events?${params.toString()}`);
      const data = await res.json();
      setEvents(data.events || []);
    } catch {
      // handled by authFetch
    } finally {
      setLoading(false);
    }
  }, [authFetch, search, service, severity]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return (
    <div className="space-y-5 min-w-0">
      {/* Filter Bar */}
      <div className="rounded-2xl bg-surface border border-border-subtle p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 relative min-w-0">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by IP, rule (R1–R5), or command..."
            aria-label="Search events"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-bg border border-border-muted text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-400"
          />
        </div>

        <div className="lg:col-span-3 min-w-0">
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            aria-label="Filter by service"
            className="w-full px-3 py-2 rounded-xl bg-bg border border-border-muted text-sm text-ink focus:outline-none focus:border-brand-400"
          >
            <option value="">All Services</option>
            <option value="ssh">SSH (22)</option>
            <option value="http">HTTP (80)</option>
            <option value="ftp">FTP (21)</option>
            <option value="telnet">Telnet (23)</option>
          </select>
        </div>

        <div className="lg:col-span-3 min-w-0">
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            aria-label="Filter by severity"
            className="w-full px-3 py-2 rounded-xl bg-bg border border-border-muted text-sm text-ink focus:outline-none focus:border-brand-400"
          >
            <option value="">All Severities</option>
            <option value="High">High (T ≥ 70)</option>
            <option value="Medium">Medium (40–69)</option>
            <option value="Low">Low (T &lt; 40)</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="rounded-2xl bg-surface border border-border-subtle overflow-hidden min-w-0">
        <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Filter className="w-4 h-4 text-brand-400" />
            Captured Sessions ({events.length})
          </div>
          <span className="text-xs text-ink-muted hidden sm:inline">Click any row to inspect score factors</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-elevated/50 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="py-3 px-4">Source IP</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Matched Rules</th>
                <th className="py-3 px-4">Factors (F/S/P/B)</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-ink-muted">
                    Loading captured events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-ink-muted">
                    No events match the current filters.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr
                    key={ev._id}
                    onClick={() => setSelected(ev)}
                    className="hover:bg-surface-elevated/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-ink">{ev.srcIp}</td>
                    <td className="py-3 px-4">
                      <ServiceBadge service={ev.service} />
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-soft">
                      {ev.rules?.length ? ev.rules.join(', ') : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-muted">
                      {ev.factors
                        ? `${ev.factors.F} / ${ev.factors.S} / ${ev.factors.P} / ${ev.factors.B}`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-brand-300">{ev.score}</td>
                    <td className="py-3 px-4">
                      <SeverityBadge severity={ev.severity} />
                    </td>
                    <td className="py-3 px-4 text-ink-muted whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(ev);
                        }}
                        aria-label={`Inspect event from ${ev.srcIp}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border-muted text-ink-soft hover:text-brand-300 hover:border-brand-400 btn-press"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EventDetailModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
