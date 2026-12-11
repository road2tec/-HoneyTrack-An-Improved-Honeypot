/**
 * Custom animated SVG product illustration of HoneyTrack's two-zone architecture:
 * Isolated Honeypot Zone (Docker) -> Single Permitted HTTP POST -> MERN Monitoring Zone.
 * Uses semantic CSS variables and zero fake/dummy statistics.
 */
export function HoneypotArchitectureSvg() {
  return (
    <svg
      viewBox="0 0 540 360"
      className="w-full h-auto drop-shadow-2xl select-none"
      role="img"
      aria-label="HoneyTrack two-zone isolated honeypot and monitoring architecture diagram"
    >
      <defs>
        <linearGradient id="ht-brand-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(var(--brand-400))" />
          <stop offset="100%" stopColor="rgb(var(--brand-600))" />
        </linearGradient>
        <linearGradient id="ht-accent-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(var(--accent-400))" />
          <stop offset="100%" stopColor="rgb(var(--accent-600))" />
        </linearGradient>
        <linearGradient id="ht-zone-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--surface-elevated))" stopOpacity="0.95" />
          <stop offset="100%" stopColor="rgb(var(--surface))" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Outer subtle frame */}
      <rect
        x="8"
        y="8"
        width="524"
        height="344"
        rx="20"
        fill="rgb(var(--surface))"
        stroke="rgb(var(--border-subtle))"
        strokeWidth="1.5"
      />

      {/* Zone 1: Isolated Honeypot Zone (Docker) */}
      <rect
        x="24"
        y="26"
        width="230"
        height="308"
        rx="14"
        fill="url(#ht-zone-bg)"
        stroke="rgb(var(--brand-500))"
        strokeOpacity="0.45"
        strokeDasharray="6 4"
        strokeWidth="1.5"
      />
      <text x="38" y="48" fill="rgb(var(--brand-300))" fontSize="11" fontWeight="700" fontFamily="monospace">
        ISOLATED ZONE (DOCKER)
      </text>

      {/* Decoy Ports Card */}
      <rect
        x="38"
        y="64"
        width="202"
        height="112"
        rx="10"
        fill="rgb(var(--bg))"
        stroke="rgb(var(--border-muted))"
        strokeWidth="1"
      />
      <text x="52" y="84" fill="rgb(var(--text))" fontSize="12" fontWeight="600">
        Python Decoy Sensor
      </text>
      <text x="52" y="100" fill="rgb(var(--text-muted))" fontSize="10">
        Low-interaction emulation
      </text>

      {/* 4 Port Pills */}
      {[
        { label: 'SSH :22', x: 52, y: 114 },
        { label: 'HTTP :80', x: 142, y: 114 },
        { label: 'FTP :21', x: 52, y: 142 },
        { label: 'TELNET :23', x: 142, y: 142 },
      ].map((p) => (
        <g key={p.label}>
          <rect
            x={p.x}
            y={p.y}
            width="82"
            height="22"
            rx="6"
            fill="rgb(var(--surface-elevated))"
            stroke="rgb(var(--brand-500))"
            strokeOpacity="0.4"
          />
          <text
            x={p.x + 41}
            y={p.y + 14}
            textAnchor="middle"
            fill="rgb(var(--brand-200))"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="600"
          >
            {p.label}
          </text>
        </g>
      ))}

      {/* Arrow down to Detection Engine */}
      <line x1="139" y1="176" x2="139" y2="206" stroke="rgb(var(--brand-400))" strokeWidth="2" />
      <polygon points="134,202 144,202 139,210" fill="rgb(var(--brand-400))" />

      {/* Detection Engine Card */}
      <rect
        x="38"
        y="212"
        width="202"
        height="104"
        rx="10"
        fill="rgb(var(--bg))"
        stroke="rgb(var(--brand-500))"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      <text x="52" y="234" fill="rgb(var(--text))" fontSize="12" fontWeight="600">
        Detection Engine
      </text>
      <text x="52" y="252" fill="rgb(var(--text-soft))" fontSize="10" fontFamily="monospace">
        Rules R1–R5 • 60s Window
      </text>
      <rect x="52" y="264" width="174" height="36" rx="7" fill="rgb(var(--surface-elevated))" />
      <text x="62" y="280" fill="rgb(var(--brand-300))" fontSize="10" fontFamily="monospace" fontWeight="600">
        T = 100(w1F + w2S + w3P + w4B)
      </text>
      <text x="62" y="294" fill="rgb(var(--text-muted))" fontSize="9.5">
        Egress locked to API POST only
      </text>

      {/* Single Permitted Path Arrow across zones */}
      <line
        x1="240"
        y1="264"
        x2="294"
        y2="264"
        stroke="rgb(var(--accent-400))"
        strokeWidth="2.5"
      />
      <polygon points="290,258 290,270 300,264" fill="rgb(var(--accent-400))" />
      <circle cx="268" cy="264" r="4" fill="rgb(var(--accent-300))">
        <animate attributeName="cx" values="244;294;244" dur="2.6s" repeatCount="indefinite" />
      </circle>
      <text x="270" y="248" textAnchor="middle" fill="rgb(var(--accent-300))" fontSize="9" fontFamily="monospace">
        POST /api/events
      </text>

      {/* Zone 2: Monitoring Zone (MERN) */}
      <rect
        x="300"
        y="26"
        width="216"
        height="308"
        rx="14"
        fill="url(#ht-zone-bg)"
        stroke="rgb(var(--accent-500))"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <text x="314" y="48" fill="rgb(var(--accent-300))" fontSize="11" fontWeight="700" fontFamily="monospace">
        MONITORING ZONE (MERN)
      </text>

      {/* Express + Socket.IO API */}
      <rect
        x="314"
        y="212"
        width="188"
        height="104"
        rx="10"
        fill="rgb(var(--bg))"
        stroke="rgb(var(--accent-500))"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <text x="328" y="234" fill="rgb(var(--text))" fontSize="12" fontWeight="600">
        Express + Socket.IO API
      </text>
      <text x="328" y="252" fill="rgb(var(--text-muted))" fontSize="10">
        API Key + JWT Auth • Nodemailer
      </text>
      <rect x="328" y="266" width="160" height="34" rx="7" fill="rgb(var(--surface-elevated))" />
      <text x="338" y="287" fill="rgb(var(--accent-300))" fontSize="10" fontFamily="monospace">
        MongoDB • events / alerts
      </text>

      {/* Arrow up to React Dashboard */}
      <line x1="408" y1="212" x2="408" y2="182" stroke="rgb(var(--accent-400))" strokeWidth="2" />
      <polygon points="403,186 413,186 408,178" fill="rgb(var(--accent-400))" />

      {/* React Dashboard Card */}
      <rect
        x="314"
        y="64"
        width="188"
        height="112"
        rx="10"
        fill="rgb(var(--bg))"
        stroke="rgb(var(--border-muted))"
        strokeWidth="1"
      />
      <text x="328" y="84" fill="rgb(var(--text))" fontSize="12" fontWeight="600">
        React SOC Dashboard
      </text>
      <text x="328" y="100" fill="rgb(var(--text-muted))" fontSize="10">
        Live feed, Recharts & alerts
      </text>

      {/* Mini UI bars inside SVG */}
      <rect x="328" y="114" width="44" height="46" rx="6" fill="rgb(var(--surface-elevated))" />
      <rect x="336" y="138" width="8" height="14" rx="2" fill="rgb(var(--accent-400))" />
      <rect x="348" y="128" width="8" height="24" rx="2" fill="rgb(var(--brand-400))" />
      <rect x="360" y="122" width="8" height="30" rx="2" fill="rgb(var(--accent-300))" />

      <rect x="380" y="114" width="108" height="20" rx="5" fill="rgb(var(--surface-elevated))" />
      <circle cx="390" cy="124" r="3.5" fill="rgb(var(--brand-400))" />
      <rect x="400" y="121" width="76" height="6" rx="3" fill="rgb(var(--border-muted))" />

      <rect x="380" y="140" width="108" height="20" rx="5" fill="rgb(var(--surface-elevated))" />
      <circle cx="390" cy="150" r="3.5" fill="rgb(var(--accent-400))" />
      <rect x="400" y="147" width="64" height="6" rx="3" fill="rgb(var(--border-muted))" />
    </svg>
  );
}
