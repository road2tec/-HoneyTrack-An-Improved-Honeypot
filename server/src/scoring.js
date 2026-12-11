/**
 * HoneyTrack Rule Engine & Threat Scoring Model (Section VII of IEEE Paper)
 *
 * T = round(100 * (w1*F + w2*S + w3*P + w4*B))
 * Initial weights: w1=0.3, w2=0.3, w3=0.2, w4=0.2; threshold tau = 70
 */

export const DEFAULT_WEIGHTS = { w1: 0.3, w2: 0.3, w3: 0.2, w4: 0.2 };
export const ALERT_THRESHOLD = 70;

export const PORT_WEIGHTS = {
  ssh: 0.7,
  telnet: 0.7,
  ftp: 0.5,
  http: 0.4,
};

export const RULE_META = {
  R1: { id: 'R1', name: 'Brute force', severity: 'High', description: '5 or more failed logins from one IP within 60 s' },
  R2: { id: 'R2', name: 'Port scan', severity: 'Medium', description: 'One IP connects to 10 or more distinct ports within 60 s' },
  R3: { id: 'R3', name: 'Malicious command', severity: 'High', description: 'Command contains wget, curl, chmod +x or rm -rf' },
  R4: { id: 'R4', name: 'Web attack', severity: 'Medium', description: 'HTTP request matches SQLi, XSS or ../ path patterns' },
  R5: { id: 'R5', name: 'Repeat offender', severity: 'Behavior', description: 'IP seen in 3 or more earlier sessions (raises B)' },
};

const MALICIOUS_CMD_RE = /(wget|curl|chmod\s+\+x|rm\s+-rf)/i;
const WEB_ATTACK_RE = /(\b(union|select|insert|drop|or\s+1=1)\b|<script|onerror=|onload=|\.\.\/|\.\.\\)/i;

export function getSeverityLevel(score) {
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

export function evaluateEvent(rawEvent, { recentIpEvents = [], priorSessionCount = 0, weights = DEFAULT_WEIGHTS, threshold = ALERT_THRESHOLD } = {}) {
  const rules = [];
  const windowCount = recentIpEvents.length + 1;

  // R1: Brute force (>= 5 failed logins within 60 s)
  const failedLogins = (rawEvent.credentials?.length || 0) +
    recentIpEvents.reduce((acc, ev) => acc + (ev.credentials?.length || 0), 0);
  if (failedLogins >= 5) {
    rules.push('R1');
  }

  // R2: Port scan (>= 10 distinct ports within 60 s)
  const distinctPorts = new Set(recentIpEvents.map((ev) => ev.dstPort));
  if (rawEvent.dstPort) distinctPorts.add(rawEvent.dstPort);
  if (distinctPorts.size >= 10 || (rawEvent._distinctPortsCount || 0) >= 10) {
    rules.push('R2');
  }

  // R3: Malicious command
  const cmds = rawEvent.commands || [];
  if (cmds.some((c) => MALICIOUS_CMD_RE.test(c))) {
    rules.push('R3');
  }

  // R4: Web attack
  if (rawEvent.http) {
    const target = `${rawEvent.http.path || ''} ${rawEvent.http.body || ''}`;
    if (WEB_ATTACK_RE.test(target)) {
      rules.push('R4');
    }
  }

  // R5: Repeat offender
  if (priorSessionCount >= 3) {
    rules.push('R5');
  }

  const F = Number(Math.min((rawEvent._freqCount || windowCount) / 10, 1).toFixed(2));
  const hasHigh = rules.some((r) => RULE_META[r]?.severity === 'High');
  const hasMed = rules.some((r) => RULE_META[r]?.severity === 'Medium');
  const S = hasHigh ? 0.9 : hasMed ? 0.6 : 0.2;
  const P = PORT_WEIGHTS[rawEvent.service] ?? 0.4;
  const B = priorSessionCount < 3 ? 0 : priorSessionCount <= 5 ? 0.5 : 1.0;

  const score = Math.round(100 * (weights.w1 * F + weights.w2 * S + weights.w3 * P + weights.w4 * B));
  const severity = getSeverityLevel(score);

  return {
    ...rawEvent,
    rules,
    factors: { F, S, P, B },
    score,
    severity,
    alert: score >= threshold,
  };
}

export function validateEventPayload(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return ['Request body must be a JSON object'];
  }
  if (!body.srcIp || typeof body.srcIp !== 'string') errors.push('srcIp is required');
  if (!['ssh', 'http', 'ftp', 'telnet'].includes(body.service)) {
    errors.push('service must be one of ssh, http, ftp, telnet');
  }
  if (typeof body.dstPort !== 'number') errors.push('dstPort must be a number');
  if (typeof body.score !== 'number' || body.score < 0 || body.score > 100) {
    errors.push('score must be a number between 0 and 100');
  }
  if (!['Low', 'Medium', 'High'].includes(body.severity)) {
    errors.push('severity must be Low, Medium, or High');
  }
  return errors;
}
