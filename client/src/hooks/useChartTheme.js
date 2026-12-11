import { useMemo } from 'react';

function readRgbVar(name, fallback) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return fallback;
  return `rgb(${raw.split(/\s+/).join(', ')})`;
}

/**
 * Reads computed CSS theme tokens so SVG-based Recharts components
 * receive concrete, high-contrast color values.
 */
export function useChartTheme() {
  return useMemo(() => {
    const brand = readRgbVar('--brand-400', '#fbbf24');
    const brandStrong = readRgbVar('--brand-500', '#f59e0b');
    const accent = readRgbVar('--accent-400', '#22d3ee');
    const grid = readRgbVar('--border-subtle', '#1e293b');
    const tick = readRgbVar('--text-muted', '#94a3b8');
    const surface = readRgbVar('--surface', '#111827');
    const surfaceElevated = readRgbVar('--surface-elevated', '#1a2333');
    const text = readRgbVar('--text', '#f8fafc');
    const border = readRgbVar('--border-muted', '#334155');

    return {
      brand,
      brandStrong,
      accent,
      danger: '#fb7185',
      success: '#34d399',
      violet: '#a78bfa',
      grid,
      tick,
      surface,
      surfaceElevated,
      text,
      border,
      tooltipStyle: {
        backgroundColor: surfaceElevated,
        borderColor: border,
        borderRadius: '0.75rem',
        color: text,
        fontSize: '12px',
        boxShadow: '0 12px 30px -10px rgba(0,0,0,0.6)',
      },
      series: [brand, accent, '#fb7185', '#34d399', '#a78bfa'],
    };
  }, []);
}
