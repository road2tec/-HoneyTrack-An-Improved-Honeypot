import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Activity,
  ShieldAlert,
  Users,
  Gauge,
  ArrowUpRight,
  Radio,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useChartTheme } from '../hooks/useChartTheme';
import { SeverityBadge, ServiceBadge } from '../components/SeverityBadge';
import { EventDetailModal } from '../components/EventDetailModal';

export function DashboardPage() {
  const { authFetch } = useAuth();
  const { liveEvents } = useOutletContext();
  const chartTheme = useChartTheme();

  const [stats, setStats] = useState(null);
  const [recentEvents, setRecentEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, eventsRes] = await Promise.all([
        authFetch('/api/stats'),
        authFetch('/api/events?limit=8'),
      ]);
      const statsData = await statsRes.json();
      const eventsData = await eventsRes.json();
      setStats(statsData);
      setRecentEvents(eventsData.events || []);
    } catch {
      // handled by authFetch
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadData();
  }, [loadData, liveEvents.length]);

  const cards = [
    {
      label: 'Total Events',
      value: stats?.summary?.totalEvents ?? '—',
      icon: Activity,
      tone: 'text-accent-300 bg-accent-500/15 border-accent-500/30',
    },
    {
      label: 'Unique Attacker IPs',
      value: stats?.summary?.uniqueIps ?? '—',
      icon: Users,
      tone: 'text-brand-300 bg-brand-500/15 border-brand-500/30',
    },
    {
      label: 'Open High Alerts',
      value: stats?.summary?.openHighAlerts ?? '—',
      icon: ShieldAlert,
      tone: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    },
    {
      label: 'Avg Threat Score',
      value: stats?.summary ? `${stats.summary.avgScore}/100` : '—',
      icon: Gauge,
      tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    },
  ];

  const feed = liveEvents.length > 0
    ? [...liveEvents, ...recentEvents.filter((r) => !liveEvents.some((l) => l._id === r._id))].slice(0, 8)
    : recentEvents;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-surface border border-border-subtle p-4 sm:p-5 flex items-center justify-between gap-4 min-w-0"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-muted truncate">{c.label}</p>
                <p className="text-2xl font-bold font-mono text-ink mt-1">
                  {loading ? '...' : c.value}
                </p>
              </div>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${c.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-surface border border-border-subtle p-5 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">Events Over Time</h2>
              <p className="text-xs text-ink-muted">Total sessions vs. High-severity alerts</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.eventsOverTime || []}>
                <defs>
                  <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartTheme.accent} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={chartTheme.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis dataKey="time" stroke={chartTheme.tick} fontSize={11} />
                <YAxis stroke={chartTheme.tick} fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={chartTheme.tooltipStyle} />
                <Area type="monotone" dataKey="events" name="Events" stroke={chartTheme.accent} fill="url(#evGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="high" name="High (T>=70)" stroke={chartTheme.danger} fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-surface border border-border-subtle p-5 min-w-0">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-ink">Top Targeted Ports</h2>
            <p className="text-xs text-ink-muted">Decoy services receiving probes</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.topPorts || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis dataKey="name" stroke={chartTheme.tick} fontSize={11} />
                <YAxis stroke={chartTheme.tick} fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={chartTheme.tooltipStyle} />
                <Bar dataKey="count" name="Sessions" fill={chartTheme.brand} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 + Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl bg-surface border border-border-subtle p-5 min-w-0">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-ink">Rule Distribution (R1–R5)</h2>
            <p className="text-xs text-ink-muted">Matched detection rules across sessions</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.attackDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {(stats?.attackDistribution || []).map((_, idx) => (
                    <Cell key={idx} fill={chartTheme.series[idx % chartTheme.series.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTheme.tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-surface border border-border-subtle p-5 min-w-0 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-ink">Live Event Feed</h2>
            </div>
            <Link
              to="/app/events"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-300 hover:text-brand-200"
            >
              View All
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border-subtle overflow-x-auto">
            {feed.map((ev) => (
              <button
                key={ev._id}
                type="button"
                onClick={() => setSelectedEvent(ev)}
                className="w-full py-2.5 px-2 -mx-2 rounded-lg hover:bg-surface-elevated/60 flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ServiceBadge service={ev.service} />
                  <span className="font-mono text-xs text-ink truncate">{ev.srcIp}</span>
                  <span className="text-[11px] font-mono text-ink-muted hidden sm:inline">
                    {(ev.rules || []).join(', ') || 'probe'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs font-semibold text-brand-300">{ev.score}</span>
                  <SeverityBadge severity={ev.severity} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
