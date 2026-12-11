import nodemailer from 'nodemailer';
import { config } from './config.js';

export function createMailer() {
  if (!config.smtp.host || !config.smtp.to) {
    return {
      async sendAlertEmail(alert) {
        // No SMTP configured in local lab mode; log cleanly without failing
        return { skipped: true, reason: 'SMTP not configured', alertId: alert._id };
      },
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  });

  return {
    async sendAlertEmail(alert) {
      const info = await transporter.sendMail({
        from: config.smtp.from,
        to: config.smtp.to,
        subject: `[HoneyTrack High Alert] ${alert.srcIp} scored ${alert.score} on ${alert.service.toUpperCase()}`,
        text: [
          `High-severity honeypot alert triggered:`,
          `Source IP: ${alert.srcIp}`,
          `Service: ${alert.service.toUpperCase()}`,
          `Threat Score: ${alert.score}/100`,
          `Matched Rules: ${(alert.rules || []).join(', ') || 'None'}`,
          `Triggered At: ${alert.lastTriggeredAt}`,
        ].join('\n'),
      });
      return { sent: true, messageId: info.messageId };
    },
  };
}
