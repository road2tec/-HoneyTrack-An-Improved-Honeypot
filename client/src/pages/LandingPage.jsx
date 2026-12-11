import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Terminal,
  Activity,
  BellRing,
  Lock,
  Layers,
  ArrowRight,
  Cpu,
  Database,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Server,
  ChevronRight,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { Reveal } from '../components/Reveal';
import { HoneypotArchitectureSvg } from '../components/HoneypotArchitectureSvg';

const FEATURES = [
  {
    icon: Terminal,
    title: 'Four Low-Interaction Decoys',
    desc: 'Emulates SSH (Paramiko), HTTP admin login, FTP, and Telnet inside isolated containers with per-session timeouts and line caps.',
    tone: 'from-brand-400 to-brand-600',
  },
  {
    icon: Cpu,
    title: 'Five-Rule Detection Engine',
    desc: 'Evaluates every session against R1 (Brute Force), R2 (Port Scan), R3 (Malicious Command), R4 (Web Attack), and R5 (Repeat Offender).',
    tone: 'from-accent-400 to-accent-600',
  },
  {
    icon: Activity,
    title: 'Weighted Threat Score (0–100)',
    desc: 'Combines frequency (F), rule severity (S), port weight (P), and attacker history (B) so sustained attacks rank above background noise.',
    tone: 'from-amber-400 to-orange-600',
  },
  {
    icon: BellRing,
    title: 'Real-Time Socket.IO & Email',
    desc: 'Streams live events to the React dashboard and dispatches rate-limited Nodemailer alerts whenever a session scores 70 or higher.',
    tone: 'from-rose-400 to-rose-600',
  },
  {
    icon: Lock,
    title: 'Strict Docker Egress Isolation',
    desc: 'Decoys run as non-root with read-only filesystems. Outbound traffic is dropped except the single API POST path from the engine.',
    tone: 'from-emerald-400 to-emerald-600',
  },
  {
    icon: Layers,
    title: 'Full Score Explainability',
    desc: 'Stores all four factor values alongside matched rules so analysts can audit exactly why any connection triggered an alert.',
    tone: 'from-violet-400 to-indigo-600',
  },
];

const TIMELINE = [
  {
    step: '01',
    title: 'Capture Decoy Session',
    desc: 'Python sensors accept connections on ports 21, 22, 23, and 80, logging source IP, credentials, commands, or HTTP payloads.',
  },
  {
    step: '02',
    title: 'Evaluate Rules R1–R5',
    desc: 'The engine checks a 60-second sliding per-IP window for brute force or port scans, plus payload regexes and repeat history.',
  },
  {
    step: '03',
    title: 'Compute Threat Score T',
    desc: 'Applies T = round(100 × (0.3F + 0.3S + 0.2P + 0.2B)) and assigns Low, Medium, or High severity.',
  },
  {
    step: '04',
    title: 'Store, Stream & Alert',
    desc: 'Authenticated POST /api/events writes to MongoDB, updates the attacker profile, pushes via Socket.IO, and emails if T ≥ 70.',
  },
];

const BENEFITS = [
  {
    icon: CheckCircle2,
    title: 'Near-Zero False Positives',
    desc: 'No legitimate user should ever connect to a decoy port, making every captured session inherently suspicious.',
  },
  {
    icon: Database,
    title: 'Unified Event Schema',
    desc: 'Normalizes SSH, HTTP, FTP, and Telnet telemetry into one MongoDB collection for cross-service correlation.',
  },
  {
    icon: Server,
    title: 'Single-Host Lab Footprint',
    desc: 'Runs cleanly on one ordinary lab computer without the memory overhead of full ELK or SIEM clusters.',
  },
  {
    icon: Eye,
    title: 'Transparent & Tunable',
    desc: 'Recompute historical scores against adjusted rule weights before promoting threshold changes to live monitoring.',
  },
];

const LIMITATIONS = [
  {
    title: 'Decoy-Only Visibility',
    desc: 'Observes only traffic directed at decoy ports, not attacks targeting real production services.',
  },
  {
    title: 'Low-Interaction Fingerprinting',
    desc: 'Skilled human attackers may recognize canned SSH/Telnet replies compared to full OS honeynets.',
  },
  {
    title: 'Payload Encoding Evasion',
    desc: 'Fixed pattern rules (R3/R4) can be bypassed by obfuscated or split commands until ML/LLM layers are added.',
  },
  {
    title: 'Shared NAT Addresses',
    desc: 'Multiple users behind one NAT IP may share session history and trigger R5 repeat-offender scoring.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col overflow-x-hidden">
      {/* Sticky Public Header (Single Theme — No Switcher) */}
      <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-bg/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-ink-soft">
            <a href="#features" className="hover:text-brand-300 transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-brand-300 transition-colors">
              Workflow
            </a>
            <a href="#security" className="hover:text-brand-300 transition-colors">
              Security & Limits
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/login"
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium text-ink-soft hover:text-ink hover:bg-surface-elevated transition-colors btn-press whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-brand-400 to-brand-500 text-slate-950 hover:from-brand-300 hover:to-brand-400 shadow-glow btn-press whitespace-nowrap"
            >
              <span>Console</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-border-subtle/60">
          {/* Soft animated background blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-brand-500/15 blur-3xl animate-float-slow"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-accent-500/12 blur-3xl animate-float-slow"
            style={{ animationDelay: '2.5s' }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6 min-w-0 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-elevated/80 border border-brand-500/30 backdrop-blur-md text-xs font-medium text-brand-300">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                <span>IEEE Lab Architecture • Docker + MERN + Socket.IO</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.12]">
                Turn Raw Honeypot Noise into{' '}
                <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-accent-300 bg-clip-text text-transparent">
                  Ranked Threat Intelligence
                </span>
              </h1>

              <p className="text-base sm:text-lg text-ink-soft leading-relaxed max-w-xl">
                HoneyTrack runs isolated Python decoys for SSH, HTTP, FTP, and Telnet, scores every
                session from 0 to 100 using five transparent rules, and streams high-severity
                alerts to a real-time SOC dashboard.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-400 to-brand-500 text-slate-950 hover:from-brand-300 hover:to-brand-400 shadow-glow btn-press"
                >
                  Launch Monitoring Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#workflow"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-surface/80 border border-border-muted text-ink hover:border-brand-500/50 hover:bg-surface-elevated backdrop-blur-md btn-press"
                >
                  Explore Scoring Model
                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <div className="rounded-2xl p-2 sm:p-3 bg-surface/60 border border-border-subtle backdrop-blur-md shadow-glow-accent">
                <HoneypotArchitectureSvg />
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <Reveal>
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-400">
                  Core Capabilities
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  Built to Close the Capture-to-Action Gap
                </h2>
                <p className="text-sm sm:text-base text-ink-muted">
                  Everything needed for a college lab or small network to capture, score, and
                  investigate unauthorized probes in one lightweight stack.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((f, idx) => {
                const Icon = f.icon;
                return (
                  <Reveal key={f.title} delay={idx * 50} className="min-w-0">
                    <div className="h-full rounded-2xl bg-surface border border-border-subtle p-5 sm:p-6 hover:border-brand-500/40 transition-colors flex flex-col gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.tone} text-slate-950 flex items-center justify-center shadow-lg`}
                      >
                        <Icon className="w-5 h-5 stroke-[2.2]" />
                      </div>
                      <h3 className="text-base font-semibold text-ink">{f.title}</h3>
                      <p className="text-sm text-ink-muted leading-relaxed">{f.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Step Timeline */}
        <section id="workflow" className="py-14 sm:py-20 bg-surface/40 border-y border-border-subtle/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <Reveal>
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-accent-400">
                  Pipeline
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  From Decoy Connection to Ranked Alert
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIMELINE.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 60} className="min-w-0">
                  <div className="h-full rounded-2xl bg-surface border border-border-subtle p-5 relative overflow-hidden">
                    <span className="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-brand-500/15 text-brand-300 border border-brand-500/30 mb-3">
                      STEP {item.step}
                    </span>
                    <h3 className="text-base font-semibold text-ink mb-2">{item.title}</h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <Reveal>
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-400">
                  Operational Advantages
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  Designed for Clarity and Low Overhead
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {BENEFITS.map((b, idx) => {
                const Icon = b.icon;
                return (
                  <Reveal key={b.title} delay={idx * 50} className="min-w-0">
                    <div className="rounded-2xl bg-surface border border-border-subtle p-5 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-accent-500/15 border border-accent-500/30 text-accent-300 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-ink">{b.title}</h3>
                        <p className="text-sm text-ink-muted mt-1 leading-relaxed">{b.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Security & Limitations */}
        <section id="security" className="py-14 sm:py-20 bg-surface/40 border-y border-border-subtle/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <Reveal>
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-rose-400">
                  Threat Model & Boundaries
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  Security Posture & Known Limitations
                </h2>
                <p className="text-sm text-ink-muted">
                  Transparently documented scope from Section IX of the HoneyTrack architecture.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {LIMITATIONS.map((lim, idx) => (
                <Reveal key={lim.title} delay={idx * 50} className="min-w-0">
                  <div className="rounded-xl bg-surface border border-border-subtle p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink">{lim.title}</h3>
                      <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">{lim.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA Banner */}
        <section className="py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <Reveal>
              <div className="rounded-3xl bg-gradient-to-br from-surface-elevated via-surface to-surface-elevated border border-brand-500/35 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-glow">
                <div className="space-y-2 max-w-xl">
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                    Ready to Inspect Live Honeypot Telemetry?
                  </h2>
                  <p className="text-sm sm:text-base text-ink-soft">
                    Sign in to the SOC dashboard, inspect factor breakdowns, or run the five worked
                    lab attack scenarios.
                  </p>
                </div>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-400 to-brand-500 text-slate-950 hover:from-brand-300 hover:to-brand-400 shadow-glow shrink-0 btn-press"
                >
                  Sign In to Console
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Rich Footer */}
      <footer className="border-t border-border-subtle bg-surface/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <Logo showTagline />
            <p className="text-xs text-ink-muted leading-relaxed max-w-xs">
              A low-interaction honeypot with rule-based threat scoring and a MERN-stack monitoring
              dashboard.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-ink uppercase tracking-wider">Architecture</p>
            <ul className="space-y-1.5 text-ink-muted">
              <li>Python Decoy Sensors (SSH, HTTP, FTP, Telnet)</li>
              <li>Rule Engine (R1–R5) & 0–100 Threat Scoring</li>
              <li>Isolated Docker Bridge + Egress Filtering</li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-ink uppercase tracking-wider">Console</p>
            <ul className="space-y-1.5 text-ink-muted">
              <li>
                <Link to="/login" className="hover:text-brand-300">
                  Administrator Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-300">
                  Create Analyst Account
                </Link>
              </li>
              <li>
                <Link to="/app" className="hover:text-brand-300">
                  SOC Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border-subtle/70 py-4 px-4 sm:px-6 text-center text-xs text-ink-muted">
          HoneyTrack Security Lab • Controlled Research Deployment
        </div>
      </footer>
    </div>
  );
}
