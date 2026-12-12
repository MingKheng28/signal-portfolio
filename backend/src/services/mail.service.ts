import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

export interface MailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
  intent?: string;
}

async function sendResend(payload: MailPayload): Promise<boolean> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [env.MAIL_TO || env.ADMIN_EMAIL],
      reply_to: payload.email,
      subject: `[Portfolio] ${payload.subject}`,
      text: `From: ${payload.name} <${payload.email}>\nCompany: ${payload.company ?? '—'}\nIntent: ${payload.intent ?? 'opportunity'}\n\n${payload.message}`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    logger.error({ status: res.status, body: (await res.text()).slice(0, 200) }, 'Resend delivery failed');
    return false;
  }
  return true;
}

async function sendSmtp(payload: MailPayload): Promise<boolean> {
  const nodemailer = await import('nodemailer');
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
  });
  await transport.sendMail({
    from: env.MAIL_FROM,
    to: env.MAIL_TO || env.ADMIN_EMAIL,
    replyTo: payload.email,
    subject: `[Portfolio] ${payload.subject}`,
    text: `From: ${payload.name} <${payload.email}>\n\n${payload.message}`,
  });
  return true;
}

async function sendWebhook(payload: MailPayload): Promise<void> {
  if (!env.CONTACT_WEBHOOK_URL) return;
  await fetch(env.CONTACT_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `New portfolio message from ${payload.name}: ${payload.subject}`,
      ...payload,
    }),
    signal: AbortSignal.timeout(8_000),
  }).catch((err) => logger.warn({ err }, 'Contact webhook failed'));
}

export async function deliverContact(
  payload: MailPayload,
): Promise<{ delivered: boolean; provider: string }> {
  await sendWebhook(payload);
  try {
    if (env.MAIL_PROVIDER === 'resend' && env.RESEND_API_KEY) {
      return { delivered: await sendResend(payload), provider: 'resend' };
    }
    if (env.MAIL_PROVIDER === 'smtp' && env.SMTP_HOST) {
      return { delivered: await sendSmtp(payload), provider: 'smtp' };
    }
  } catch (err) {
    logger.error({ err }, 'Contact delivery failed, falling back to console');
  }
  logger.info(
    { contact: payload },
    'Contact message received (console provider — set MAIL_PROVIDER to deliver by email)',
  );
  return { delivered: true, provider: 'console' };
}
