# HoneyTrack Design System & Architecture

## Overview
HoneyTrack uses a **single cohesive dark SOC theme** (**Obsidian Amber SOC**) without a theme switcher, built with Tailwind CSS and RGB triplet CSS custom properties in `client/src/index.css`.

## Color Tokens (`client/src/index.css`)
All colors are defined as space-separated RGB triplets on `:root` and mapped in `client/tailwind.config.js` using `rgb(var(--token) / <alpha-value>)`:

- **Surfaces & Borders**:
  - `--bg` (`9 13 22` / `#090D16`): Page background
  - `--surface` (`17 24 39` / `#111827`): Card and table surface
  - `--surface-elevated` (`26 35 51` / `#1A2333`): Modals, popovers, and elevated panels
  - `--border-subtle` (`30 41 59`) & `--border-muted` (`51 65 85`)
- **Typography**:
  - `--text` (`248 250 252`), `--text-soft` (`203 213 225`), `--text-muted` (`148 163 184`)
- **Brand Scale (`--brand-50` – `--brand-950`)**: Honey Amber (`#F59E0B` at 500)
- **Accent Scale (`--accent-50` – `--accent-950`)**: Cyber Cyan (`#06B6D4` at 500)
- **Glow**: `--glow` (`245 158 11`)

## Charts & SVG (`client/src/hooks/useChartTheme.js`)
SVG attributes in Recharts do not resolve CSS variables directly. `useChartTheme()` reads computed CSS variables from `document.documentElement` and supplies concrete `rgb(...)` values for grid lines, axis ticks, tooltips, and series colors.

## Motion & Accessibility
- `Reveal` (`client/src/components/Reveal.jsx`) uses `IntersectionObserver` plus a scroll-position fallback so sections never remain hidden after fast scrolling or anchor jumps.
- All animations respect `@media (prefers-reduced-motion: reduce)`.
