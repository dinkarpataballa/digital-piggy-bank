import nodemailer from 'nodemailer';
import { config } from '../config.js';

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  return transporter;
}

export async function sendResetEmail(email, token) {
  const transport = await getTransporter();
  const resetUrl = `${config.clientUrl}/reset-password?token=${token}`;

  const info = await transport.sendMail({
    from: '"Piggy Bank" <noreply@piggybank.dev>',
    to: email,
    subject: 'Reset your password',
    text: `Click this link to reset your password: ${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, you can ignore this email.`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #ec4899;">Piggy Bank Password Reset</h2>
        <p>Click the button below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; background: #ec4899; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: bold;">Reset Password</a>
        <p style="color: #888; font-size: 14px; margin-top: 24px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  console.log('Password reset email sent. Preview URL:', nodemailer.getTestMessageUrl(info));
}
