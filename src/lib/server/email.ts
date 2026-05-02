import nodemailer from 'nodemailer';

const hasSmtp = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS,
);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

async function sendMail(message: nodemailer.SendMailOptions) {
  if (!transporter) {
    console.info(`[email skipped] ${message.subject} -> ${message.to}`);
    return { skipped: true as const };
  }
  return transporter.sendMail(message);
}

const appUrl = () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export function sendVerificationEmail(to: string, token: string) {
  return sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Verify your email',
    html: `<p><a href="${appUrl()}/verify-email?token=${token}">Verify your email</a></p>`,
  });
}

export function sendOrderConfirmation(to: string, order: { orderNumber?: string; total: number; currency: string }) {
  return sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `Order ${order.orderNumber ?? ''} confirmed`,
    html: `<h2>Thanks for your order</h2><p>Total: ${order.total} ${order.currency}</p>`,
  });
}

export function sendOrderStatusEmail(
  to: string,
  order: { orderNumber?: string; status: string; trackingNumber?: string },
) {
  return sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `Order ${order.orderNumber ?? ''} — ${order.status}`,
    html: `<p>Your order status is now <strong>${order.status}</strong>.</p>${
      order.trackingNumber ? `<p>Tracking: ${order.trackingNumber}</p>` : ''
    }`,
  });
}
