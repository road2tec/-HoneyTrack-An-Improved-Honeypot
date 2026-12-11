import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { EventDetailModal } from '../components/EventDetailModal';

describe('HoneyTrack Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the Landing Page with single theme (no theme switcher)', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Ranked Threat Intelligence/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /HoneyTrack two-zone/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument();
  });

  it('redirects unauthenticated /app access to /login (TC13)', () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Sign In to HoneyTrack SOC/i)).toBeInTheDocument();
  });

  it('fills lab admin credentials on login page when clicking Use Lab Admin', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /Use Lab Admin/i }));
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue('admin@honeytrack.lab');
  });

  it('renders EventDetailModal with explainable score factors (G5)', () => {
    const sampleEvent = {
      _id: '1',
      srcIp: '192.168.56.20',
      srcPort: 51544,
      dstPort: 22,
      service: 'ssh',
      timestamp: new Date().toISOString(),
      rules: ['R1', 'R5'],
      factors: { F: 0.8, S: 0.9, P: 0.7, B: 0.5 },
      score: 75,
      severity: 'High',
      credentials: [{ username: 'root', password: 'password123' }],
      commands: [],
    };
    render(<EventDetailModal event={sampleEvent} onClose={() => {}} />);
    expect(screen.getByText(/Threat Score Breakdown/i)).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText(/Frequency \(F\)/i)).toBeInTheDocument();
    expect(screen.getByText(/R1/)).toBeInTheDocument();
  });
});
