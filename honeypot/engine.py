"""HoneyTrack Detection Engine (Algorithm 1, Rules R1-R5, Threat Score T)."""

import json
import os
import re
import time
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
import requests

API_URL = os.getenv("HONEYTRACK_API_URL", "http://api:5000/api/events")
API_KEY = os.getenv("SENSOR_API_KEY", "honeytrack-sensor-key-dev")
QUEUE_FILE = Path(os.getenv("RETRY_QUEUE_PATH", "/tmp/honeytrack_retry_queue.jsonl"))

WEIGHTS = {"w1": 0.3, "w2": 0.3, "w3": 0.2, "w4": 0.2}
ALERT_THRESHOLD = int(os.getenv("ALERT_THRESHOLD", "70"))

PORT_WEIGHTS = {"ssh": 0.7, "telnet": 0.7, "ftp": 0.5, "http": 0.4}
MALICIOUS_CMD_RE = re.compile(r"(wget|curl|chmod\s+\+x|rm\s+-rf)", re.IGNORECASE)
WEB_ATTACK_RE = re.compile(
    r"(\b(union|select|insert|drop|or\s+1=1)\b|<script|onerror=|onload=|\.\./|\.\.\\)",
    re.IGNORECASE,
)


class DetectionEngine:
    def __init__(self):
        self.window: dict[str, list[dict]] = defaultdict(list)
        self.history: dict[str, int] = defaultdict(int)

    def process_session(self, raw: dict) -> dict:
        now = time.time()
        ip = raw["srcIp"]

        # Keep 60-second sliding window per IP
        self.window[ip] = [ev for ev in self.window[ip] if now - ev["_ts"] <= 60.0]
        recent = self.window[ip]

        rules: list[str] = []
        failed_logins = len(raw.get("credentials", [])) + sum(
            len(ev.get("credentials", [])) for ev in recent
        )
        if failed_logins >= 5:
            rules.append("R1")

        distinct_ports = {ev["dstPort"] for ev in recent} | {raw["dstPort"]}
        if len(distinct_ports) >= 10:
            rules.append("R2")

        if any(MALICIOUS_CMD_RE.search(cmd) for cmd in raw.get("commands", [])):
            rules.append("R3")

        http_data = raw.get("http")
        if http_data:
            target = f"{http_data.get('path', '')} {http_data.get('body', '')}"
            if WEB_ATTACK_RE.search(target):
                rules.append("R4")

        prior_sessions = self.history[ip]
        if prior_sessions >= 3:
            rules.append("R5")

        n = len(recent) + 1
        F = round(min(n / 10.0, 1.0), 2)
        if "R1" in rules or "R3" in rules:
            S = 0.9
        elif "R2" in rules or "R4" in rules:
            S = 0.6
        else:
            S = 0.2

        P = PORT_WEIGHTS.get(raw["service"], 0.4)
        B = 0.0 if prior_sessions < 3 else (0.5 if prior_sessions <= 5 else 1.0)

        T = round(100 * (WEIGHTS["w1"] * F + WEIGHTS["w2"] * S + WEIGHTS["w3"] * P + WEIGHTS["w4"] * B))
        severity = "High" if T >= 70 else ("Medium" if T >= 40 else "Low")

        event = {
            "srcIp": ip,
            "srcPort": raw.get("srcPort", 0),
            "dstPort": raw["dstPort"],
            "service": raw["service"],
            "timestamp": raw.get("timestamp") or datetime.now(timezone.utc).isoformat(),
            "credentials": raw.get("credentials", []),
            "commands": raw.get("commands", []),
            "rules": rules,
            "factors": {"F": F, "S": S, "P": P, "B": B},
            "score": T,
            "severity": severity,
        }
        if http_data:
            event["http"] = http_data

        self.window[ip].append({**event, "_ts": now})
        self.history[ip] += 1

        self._send_or_queue(event)
        return event

    def _send_or_queue(self, event: dict) -> None:
        self._flush_queue()
        if not self._post_event(event):
            with QUEUE_FILE.open("a", encoding="utf-8") as fh:
                fh.write(json.dumps(event) + "\n")

    def _post_event(self, event: dict) -> bool:
        try:
            resp = requests.post(
                API_URL,
                json=event,
                headers={"X-API-Key": API_KEY},
                timeout=3,
            )
            return resp.status_code in (200, 201)
        except requests.RequestException:
            return False

    def _flush_queue(self) -> None:
        if not QUEUE_FILE.exists():
            return
        lines = QUEUE_FILE.read_text(encoding="utf-8").splitlines()
        remaining = []
        for idx, line in enumerate(lines):
            if not line.strip():
                continue
            ev = json.loads(line)
            if not self._post_event(ev):
                remaining = lines[idx:]
                break
        if remaining:
            QUEUE_FILE.write_text("\n".join(remaining) + "\n", encoding="utf-8")
        else:
            QUEUE_FILE.unlink(missing_ok=True)
