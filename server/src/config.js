import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'honeytrack-dev-jwt-secret-change-in-prod',
  sensorApiKey: process.env.SENSOR_API_KEY || 'honeytrack-sensor-key-dev',
  alertThreshold: Number(process.env.ALERT_THRESHOLD || 70),
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    to: process.env.ALERT_EMAIL_TO || '',
    from: process.env.ALERT_EMAIL_FROM || 'alerts@honeytrack.local',
  },
};
