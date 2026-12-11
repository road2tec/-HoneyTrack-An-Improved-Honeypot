import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, ShieldCheck, KeyRound, AlertCircle } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillLabAdmin = () => {
    setEmail('admin@honeytrack.lab');
    setPassword('HoneyTrack@2026');
    setError('');
  };

  return (
    <div className="min-h-screen bg-bg text-ink grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-surface-elevated via-surface to-bg border-b lg:border-b-0 lg:border-r border-border-subtle p-6 sm:p-10 flex flex-col justify-between gap-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-brand-500/15 blur-3xl"
        />
        <div className="relative space-y-6">
          <Link to="/" className="inline-block">
            <Logo showTagline />
          </Link>

          <div className="space-y-3 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-accent-300 bg-accent-500/10 border border-accent-500/30 px-2.5 py-1 rounded-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              Monitoring Zone Access
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {isRegister ? 'Create Analyst Account' : 'Sign In to HoneyTrack SOC'}
            </h1>
            <p className="text-sm text-ink-soft leading-relaxed">
              Access real-time Socket.IO telemetry, inspect threat score factors (F, S, P, B), and
              acknowledge high-severity alerts.
            </p>
          </div>
        </div>

        <div className="relative rounded-2xl bg-bg/70 border border-border-subtle p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-ink-soft font-medium">
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-brand-400" />
              Security Boundaries
            </span>
            <span className="font-mono text-brand-300">JWT + bcrypt</span>
          </div>
          <p className="text-ink-muted leading-relaxed">
            Dashboard tokens cannot inject honeypot events. Sensor ingestion uses a separate API
            key on <code className="font-mono text-accent-300">POST /api/events</code>.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-up">
          <div>
            <h2 className="text-xl font-bold text-ink">
              {isRegister ? 'Register' : 'Welcome back'}
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              {isRegister
                ? 'Already have an account? '
                : 'Need an analyst account? '}
              <Link
                to={isRegister ? '/login' : '/register'}
                className="text-brand-300 hover:text-brand-200 font-medium"
              >
                {isRegister ? 'Sign in' : 'Register'}
              </Link>
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-300 flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-1.5">
                <label htmlFor="name" className="block text-xs font-medium text-ink-soft">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lab Analyst"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border-muted text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-ink-soft">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@honeytrack.lab"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border-muted text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-ink-soft">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border-muted text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-400 to-brand-500 text-slate-950 hover:from-brand-300 hover:to-brand-400 disabled:opacity-60 shadow-glow btn-press"
            >
              {submitting ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {!isRegister && (
            <div className="rounded-xl bg-surface border border-border-subtle p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-medium text-ink-soft">Seeded Lab Admin</p>
                <p className="font-mono text-ink-muted mt-0.5">admin@honeytrack.lab</p>
              </div>
              <button
                type="button"
                onClick={fillLabAdmin}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-elevated border border-border-muted text-brand-300 hover:border-brand-400 btn-press"
              >
                Use Lab Admin
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
