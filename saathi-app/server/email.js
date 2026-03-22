// server/email.js
// ─────────────────────────────────────────────────────────────────────────────
// Email service for Saathi Calendar.
//
// In DEVELOPMENT (no SMTP configured): codes are printed to the terminal
// so you never need real email to test forgot-password.
//
// In PRODUCTION: set SMTP_* env vars and real emails are sent.
// Supports: Gmail, SendGrid, Mailgun, any SMTP provider.
// ─────────────────────────────────────────────────────────────────────────────

const nodemailer = require('nodemailer');

// ── Build transporter ────────────────────────────────────────────────────────
function createTransporter() {
  // If no SMTP host is configured, use Ethereal (test-only) or console
  if (!process.env.SMTP_HOST && !process.env.SMTP_SERVICE) {
    // Console-only mode — prints emails to terminal
    return null;
  }

  // Gmail shortcut: set SMTP_SERVICE=gmail
  if (process.env.SMTP_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // Use App Password, not your real password
      },
    });
  }

  // Generic SMTP (SendGrid, Mailgun, Brevo, etc.)
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true', // true for port 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ── Send password reset OTP ──────────────────────────────────────────────────
async function sendPasswordResetEmail({ to, name, code, expiresInMinutes = 15 }) {
  const subject   = 'Saathi Calendar — Password Reset Code';
  const fromName  = process.env.EMAIL_FROM_NAME  || 'Saathi Calendar';
  const fromEmail = process.env.EMAIL_FROM       || 'noreply@saathi.app';
  const from      = `"${fromName}" <${fromEmail}>`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Password Reset</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fa;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;
              box-shadow:0 4px 24px rgba(0,0,0,.08);overflow:hidden;border:1px solid #e8eaed;">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#1a73e8 0%,#1557b0 100%);padding:32px 40px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;width:20px;height:20px;">
          <div style="background:#7eb8f9;border-radius:2px;"></div>
          <div style="background:#ef9a9a;border-radius:2px;"></div>
          <div style="background:#fff176;border-radius:2px;"></div>
          <div style="background:#a5d6a7;border-radius:2px;"></div>
        </div>
        <span style="color:#fff;font-size:18px;font-weight:700;letter-spacing:-.3px;">Saathi Calendar</span>
      </div>
      <h1 style="color:#fff;font-size:22px;font-weight:700;margin:0;line-height:1.3;">
        Password Reset Request
      </h1>
    </div>

    <!-- Body -->
    <div style="padding:32px 40px;">
      <p style="color:#3c4043;font-size:15px;margin:0 0 8px;">Hello <strong>${name}</strong>,</p>
      <p style="color:#5f6368;font-size:14px;line-height:1.6;margin:0 0 28px;">
        You requested to reset your password for your Saathi Calendar account.
        Use the code below — it expires in <strong>${expiresInMinutes} minutes</strong>.
      </p>

      <!-- Code box -->
      <div style="background:#f0f6ff;border:2px solid #d2e3fc;border-radius:12px;
                  padding:24px;text-align:center;margin:0 0 28px;">
        <p style="color:#80868b;font-size:11px;font-weight:700;letter-spacing:2px;
                  text-transform:uppercase;margin:0 0 12px;">Your Reset Code</p>
        <div style="font-size:40px;font-weight:800;letter-spacing:10px;color:#1a73e8;
                    font-family:'Courier New',monospace;line-height:1;">
          ${code}
        </div>
        <p style="color:#80868b;font-size:12px;margin:12px 0 0;">
          Expires in ${expiresInMinutes} minutes
        </p>
      </div>

      <p style="color:#5f6368;font-size:13px;line-height:1.6;margin:0 0 8px;">
        Enter this code on the password reset page to set a new password.
      </p>
      <p style="color:#5f6368;font-size:13px;line-height:1.6;margin:0;">
        If you didn't request this, you can safely ignore this email.
        Your password will not change.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#f8f9fa;padding:20px 40px;border-top:1px solid #e8eaed;">
      <p style="color:#80868b;font-size:12px;margin:0;line-height:1.5;">
        This email was sent by Saathi Calendar. Do not reply to this email.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
Hello ${name},

Your Saathi Calendar password reset code is:

  ${code}

This code expires in ${expiresInMinutes} minutes.

If you didn't request this, ignore this email.
  `.trim();

  const transporter = createTransporter();

  if (!transporter) {
    // ── DEV MODE: print to terminal ──────────────────────────────────────────
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════╗');
    console.log('║  📧  PASSWORD RESET EMAIL (DEV — no SMTP set)    ║');
    console.log('╠══════════════════════════════════════════════════╣');
    console.log(`║  To:      ${to.padEnd(40)}║`);
    console.log(`║  Name:    ${name.padEnd(40)}║`);
    console.log(`║  Code:    ${code.padEnd(40)}║`);
    console.log(`║  Expires: ${expiresInMinutes} minutes${' '.repeat(33)}║`);
    console.log('╚══════════════════════════════════════════════════╝');
    console.log('\n');
    return { messageId: 'dev-console', previewUrl: null };
  }

  const info = await transporter.sendMail({ from, to, subject, text, html });
  console.log(`[email] Reset code sent to ${to} — messageId: ${info.messageId}`);
  return info;
}

// ── Send welcome email ────────────────────────────────────────────────────────
async function sendWelcomeEmail({ to, name }) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[email-dev] Welcome email would be sent to ${to} (${name})`);
    return;
  }

  const subject  = 'Welcome to Saathi Calendar!';
  const from     = `"${process.env.EMAIL_FROM_NAME || 'Saathi Calendar'}" <${process.env.EMAIL_FROM || 'noreply@saathi.app'}>`;
  const text     = `Hello ${name},\n\nWelcome to Saathi Calendar! Your account is ready.\n\nLogin at: ${process.env.CLIENT_URL || 'http://localhost:5173'}`;

  await transporter.sendMail({ from, to, subject, text });
  console.log(`[email] Welcome email sent to ${to}`);
}

module.exports = { sendPasswordResetEmail, sendWelcomeEmail };
