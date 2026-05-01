import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

const hasSmtpConfig = Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS);
const transporter = hasSmtpConfig
  ? nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: +process.env.SMTP_PORT,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  })
  : null;

const sendMail = async (message) => {
  if (!transporter) {
    logger.info(`Email skipped because SMTP is not configured: ${message.subject} -> ${message.to}`);
    return { skipped: true };
  }
  return transporter.sendMail(message);
};

export const sendVerificationEmail = (to, token) =>
  sendMail({
    from: process.env.EMAIL_FROM, to, subject: 'Verify your email',
    html: `<a href="${process.env.CLIENT_URL}/verify?token=${token}">Verify</a>`,
  });

export const sendOrderConfirmation = (to, order) =>
  sendMail({
    from: process.env.EMAIL_FROM, to,
    subject: `Order ${order.orderNumber} confirmed`,
    html: `<h2>Thanks for your order</h2><p>Total: ${order.total} ${order.currency}</p>`,
  });
