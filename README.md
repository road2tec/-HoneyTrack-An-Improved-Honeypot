# HoneyTrack

A Low-Interaction Honeypot with Rule-Based Threat Scoring (`R1`–`R5`, `0–100`) and a MERN-Stack Real-Time Monitoring Dashboard.

## Project Structure

- `client/` — React + Vite + Tailwind CSS + Recharts + Socket.IO SOC dashboard (single **Obsidian Amber SOC** theme)
- `server/` — Node.js + Express + Socket.IO + JWT + Mongoose REST API (includes automatic seeded in-memory fallback when `MONGO_URI` is not set)
- `honeypot/` — Python decoy sensor (`SSH`, `HTTP`, `FTP`, `Telnet`) & rule-based Detection Engine
- `docker-compose.yml` — Isolated two-network Docker deployment (`honeypot_net` + `monitoring_net`)
- `docs/DESIGN_SYSTEM.md` — Theme tokens, chart hook, and motion documentation

## Prerequisites

- **Node.js** `>= 20` and **npm**
- **Python 3.12+** (only if running the Python sensor directly without Docker)
- **Docker & Docker Compose** (optional, for isolated container deployment)

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Run Backend API & Frontend Dev Server
Open two terminals in the project root (`honeytrack/`):

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
npm run dev:client
```

Open `http://localhost:5173` in your browser.

### Default Lab Admin Credentials
- **Email:** `admin@honeytrack.lab`
- **Password:** `HoneyTrack@2026`
*(You can also click **Use Lab Admin** on the Sign-In page.)*

## Running Tests & Production Build

```bash
# Run backend unit & API tests (7 tests)
npm run test:server

# Run frontend unit tests (4 tests)
npm run test:client

# Run all tests
npm test

# Build frontend for production
npm run build
```

## Running with Docker (Isolated Honeypot + Monitoring)

```bash
docker compose up --build
```

- Exposed decoy ports: `21` (FTP), `22` (SSH), `23` (Telnet), `80` (HTTP)
- Monitoring API bound to localhost: `http://127.0.0.1:5000`

## MongoDB Compass Integration

1. Ensure **MongoDB Community Server** is running locally on port `27017`.
2. `server/.env` is pre-configured with:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/honeytrack
   ```
3. Start the backend (`npm run dev:server`). When it connects to an empty `honeytrack` database, it automatically seeds the `users`, `events`, `alerts`, and `attackers` collections. *(If local MongoDB is not running, the backend logs `store: memory` and falls back to the in-memory store.)*
4. Open **MongoDB Compass**, connect to:
   ```
   mongodb://127.0.0.1:27017/honeytrack
   ```
   and inspect the four collections: `events`, `alerts`, `attackers`, and `users`.

## Environment Variables (`server/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Express + Socket.IO port |
| `MONGO_URI` | *(empty — uses in-memory store)* | MongoDB connection string |
| `JWT_SECRET` | `honeytrack-dev-jwt-secret-change-in-prod` | JWT signing secret |
| `SENSOR_API_KEY` | `honeytrack-sensor-key-dev` | API key for `POST /api/events` |
| `ALERT_THRESHOLD` | `70` | Threat score threshold for High alerts |
