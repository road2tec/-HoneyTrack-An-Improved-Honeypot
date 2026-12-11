import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createStore } from '../src/store.js';
import { createApp } from '../src/app.js';
import { evaluateEvent } from '../src/scoring.js';
import { config } from '../src/config.js';

describe('HoneyTrack Threat Scoring Model (Section VII)', () => {
  it('computes T=75 (High) for 8 failed SSH logins from a known IP (3-5 prior sessions)', () => {
    const result = evaluateEvent(
      {
        srcIp: '192.168.56.20',
        dstPort: 22,
        service: 'ssh',
        credentials: Array.from({ length: 8 }, (_, i) => ({ username: 'root', password: `p${i}` })),
        _freqCount: 8,
      },
      { priorSessionCount: 4 }
    );
    expect(result.rules).toContain('R1');
    expect(result.rules).toContain('R5');
    expect(result.factors).toEqual({ F: 0.8, S: 0.9, P: 0.7, B: 0.5 });
    expect(result.score).toBe(75);
    expect(result.severity).toBe('High');
    expect(result.alert).toBe(true);
  });

  it('computes T=23 (Low) for a single failed SSH login from a new IP', () => {
    const result = evaluateEvent(
      {
        srcIp: '192.168.56.90',
        dstPort: 22,
        service: 'ssh',
        credentials: [{ username: 'root', password: 'wrong' }],
        _freqCount: 1,
      },
      { priorSessionCount: 0 }
    );
    expect(result.rules).toEqual([]);
    expect(result.factors).toEqual({ F: 0.1, S: 0.2, P: 0.7, B: 0 });
    expect(result.score).toBe(23);
    expect(result.severity).toBe('Low');
    expect(result.alert).toBe(false);
  });

  it('caps HTTP R4 web attack from a new IP at 56 (below alert threshold)', () => {
    const result = evaluateEvent(
      {
        srcIp: '192.168.56.91',
        dstPort: 80,
        service: 'http',
        http: { method: 'GET', path: '/admin?id=1 OR 1=1', body: '' },
        _freqCount: 10,
      },
      { priorSessionCount: 0 }
    );
    expect(result.rules).toContain('R4');
    expect(result.score).toBe(56);
    expect(result.severity).toBe('Medium');
    expect(result.alert).toBe(false);
  });
});

describe('HoneyTrack REST API (TC07-TC14)', () => {
  let app;
  let token;

  beforeEach(async () => {
    const store = await createStore({ mongoUri: '', seed: true });
    app = createApp({ store, config });
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@honeytrack.lab', password: 'HoneyTrack@2026' });
    token = loginRes.body.token;
  });

  it('TC11 & TC12: returns JWT on valid login and 401 on wrong password', async () => {
    expect(token).toBeTruthy();
    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@honeytrack.lab', password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  it('TC07-TC09: enforces API key and schema validation on POST /api/events', async () => {
    const noKey = await request(app).post('/api/events').send({});
    expect(noKey.status).toBe(401);

    const malformed = await request(app)
      .post('/api/events')
      .set('x-api-key', config.sensorApiKey)
      .send({ srcIp: '10.0.0.5' });
    expect(malformed.status).toBe(400);

    const valid = await request(app)
      .post('/api/events')
      .set('x-api-key', config.sensorApiKey)
      .send({
        srcIp: '10.0.0.55',
        srcPort: 50000,
        dstPort: 22,
        service: 'ssh',
        rules: ['R1', 'R5'],
        factors: { F: 0.9, S: 0.9, P: 0.7, B: 0.5 },
        score: 78,
        severity: 'High',
      });
    expect(valid.status).toBe(201);
    expect(valid.body.alert).toBeTruthy();
    expect(valid.body.alert.score).toBe(78);
  });

  it('TC13 & TC14: protects GET /api/events with JWT and supports filtering', async () => {
    const unauth = await request(app).get('/api/events');
    expect(unauth.status).toBe(401);

    const filtered = await request(app)
      .get('/api/events?service=ssh&severity=High')
      .set('Authorization', `Bearer ${token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.events.length).toBeGreaterThan(0);
    expect(filtered.body.events.every((e) => e.service === 'ssh' && e.severity === 'High')).toBe(true);
  });

  it('acknowledges an open alert via PATCH /api/alerts/:id', async () => {
    const alertsRes = await request(app)
      .get('/api/alerts')
      .set('Authorization', `Bearer ${token}`);
    const open = alertsRes.body.alerts.find((a) => !a.acknowledged);
    expect(open).toBeTruthy();

    const ackRes = await request(app)
      .patch(`/api/alerts/${open._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(ackRes.status).toBe(200);
    expect(ackRes.body.alert.acknowledged).toBe(true);
  });
});
