import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListFilter,
  BellRing,
  Users,
  FlaskConical,
  LogOut,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import { io } from 'socket.io-client';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/events', label: 'Events Explorer', icon: ListFilter },
  { to: '/app/alerts', label: 'Alerts Center', icon: BellRing },
  { to: '/app/attackers', label: 'Attackers', icon: Users },
  { to: '/app/simulator', label: 'Lab Simulator', icon: FlaskConical },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [liveEvents, setLiveEvents] = useState([]);

  useEffect(() => {
    const socket = io('/', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('event:new', (ev) => {
      setLiveEvents((prev) => [ev, ...prev].slice(0, 20));
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-surface-elevated via-surface to-bg border-r border-border-subtle">
      <div className="h-16 px-5 flex items-center justify-between border-b border-border-subtle shrink-0">
        <Logo showTagline />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-elevated"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30 shadow-sm'
                    : 'text-ink-soft hover:text-ink hover:bg-surface-elevated/80 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-400"
                    />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-brand-400' : 'text-ink-muted group-hover:text-ink'}`} />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border-subtle space-y-2 shrink-0">
        <div className="px-3 py-2 rounded-xl bg-bg/60 border border-border-subtle">
          <p className="text-xs font-medium text-ink truncate">{user?.name || 'Lab Admin'}</p>
          <p className="text-[11px] font-mono text-ink-muted truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-ink-soft hover:text-rose-300 hover:bg-rose-500/10 transition-colors btn-press"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-border-subtle/80 bg-bg/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-ink-soft hover:text-ink hover:bg-surface-elevated"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink truncate">
                {NAV_ITEMS.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)))?.label || 'HoneyTrack'}
              </p>
              <p className="text-[11px] text-ink-muted hidden sm:block">
                Isolated Capture & Rule-Based Threat Scoring
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                connected
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-surface-elevated text-ink-muted border-border-subtle'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${connected ? 'animate-pulse text-emerald-400' : ''}`} />
              <span>{connected ? 'Live Socket' : 'REST Sync'}</span>
            </div>
          </div>
        </header>

        <main key={location.pathname} className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto animate-fade-up">
          <Outlet context={{ liveEvents }} />
        </main>
      </div>
    </div>
  );
}
