import { useState } from 'react';
import { Play, FlaskConical, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge, ServiceBadge } from '../components/SeverityBadge';

const SCENARIOS = [
  {
    id: 'benign_http',
    title: 'Single HTTP GET (New IP)',
    desc: 'Simulates an ordinary GET / probe with no malicious payload (Table VII baseline).',
    expected: 'Low (~17)',
  },
  {
    id: 'sqli_http',
    title: 'SQL Injection (4 HTTP Requests)',
    desc: 'Triggers R4 (Web Attack) against the fake /admin/login endpoint.',
    expected: 'Low/Medium (~38)',
  },
  {
    id: 'nmap_scan',
    title: 'Nmap Scan of 12 Ports',
    desc: 'Triggers R2 (Port Scan) with 12 distinct ports in 60 seconds.',
    expected: 'Medium (~62)',
  },
  {
    id: 'ssh_bruteforce',
    title: '8 Failed SSH Logins (Known IP)',
    desc: 'Triggers R1 (Brute Force) + R5 (Repeat Offender) and fires a High Alert.',
    expected: 'High (≥ 70)',
  },
  {
    id: 'telnet_malware',
    title: 'Telnet Login + wget Malware',
    desc: 'Triggers R3 (Malicious Command) + R5 and fires a High Alert.',
    expected: 'High (≥ 70)',
  },
];

export function SimulatorPage() {
  const { authFetch } = useAuth();
  const [runningId, setRunningId] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  const runScenario = async (id) => {
    setRunningId(id);
    try {
      const res = await authFetch('/api/simulate', {
        method: 'POST',
        body: JSON.stringify({ scenario: id }),
      });
      const data = await res.json();
      setLastResult(data);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold text-ink flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-brand-400" />
          Lab Scenario Simulator (Table VII)
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Run the five worked scenarios from the paper through the live scoring engine and Socket.IO pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCENARIOS.map((sc) => (
          <div
            key={sc.id}
            className="rounded-2xl bg-surface border border-border-subtle p-5 flex flex-col justify-between gap-4 min-w-0"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink">{sc.title}</h2>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-elevated text-ink-soft border border-border-subtle">
                  {sc.expected}
                </span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">{sc.desc}</p>
            </div>

            <button
              type="button"
              disabled={runningId === sc.id}
              onClick={() => runScenario(sc.id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-surface-elevated border border-border-muted text-brand-300 hover:border-brand-400 hover:bg-brand-500/10 disabled:opacity-50 btn-press"
            >
              <Play className="w-3.5 h-3.5" />
              {runningId === sc.id ? 'Running...' : 'Run Scenario'}
            </button>
          </div>
        ))}
      </div>

      {lastResult?.event && (
        <div className="rounded-2xl bg-surface-elevated/70 border border-brand-500/35 p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="w-4 h-4" />
            Event Stored & Broadcasted
          </div>
          <div className="flex items-center gap-3 flex-wrap text-xs">
            <span className="font-mono text-ink">{lastResult.event.srcIp}</span>
            <ServiceBadge service={lastResult.event.service} />
            <SeverityBadge severity={lastResult.event.severity} />
            <span className="font-mono text-brand-300 font-bold">
              Score: {lastResult.event.score}/100
            </span>
            <span className="font-mono text-ink-muted">
              Rules: {(lastResult.event.rules || []).join(', ') || 'None'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
