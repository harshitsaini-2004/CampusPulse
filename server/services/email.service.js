const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    if (env.SMTP.USER && env.SMTP.PASS && env.SMTP.HOST !== 'smtp.ethereal.email') {
      transporter = nodemailer.createTransport({
        host: env.SMTP.HOST,
        port: env.SMTP.PORT,
        secure: env.SMTP.PORT === 465,
        auth: {
          user: env.SMTP.USER,
          pass: env.SMTP.PASS,
        },
      });
    } else {
      // In development / test without production SMTP, use mock/stream transport with console logs
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('\n================ [EMAIL SERVICE SIMULATION] ================');
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`From: ${mailOptions.from || env.SMTP.FROM}`);
          if (mailOptions.text) console.log(`Text Body:\n${mailOptions.text}`);
          console.log('============================================================\n');
          return { messageId: `mock-mail-${Date.now()}` };
        },
      };
    }
  }
  return transporter;
};

/**
 * Send Password Reset Email with Token & Link
 */
const sendPasswordResetEmail = async (toEmail, resetToken, userName = 'Student') => {
  const mailClient = getTransporter();
  const resetUrl = `${env.CLIENT_URL}/reset-password/${resetToken}`;

  const mailOptions = {
    from: env.SMTP.FROM,
    to: toEmail,
    subject: 'CampusPulse - Password Reset Request',
    text: `Hello ${userName},\n\nYou requested a password reset for your CampusPulse account.\nPlease click the link below (valid for 10 minutes):\n\n${resetUrl}\n\nIf you did not request this, please ignore this email. Your password will remain unchanged.\n\nRegards,\nCampusPulse Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f46e5; margin-bottom: 8px;">CampusPulse</h2>
        <p style="font-size: 14px; color: #64748b; margin-top: 0;">Smart Campus Issue & Resource Tracker</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
        <p>Hello <strong>${userName}</strong>,</p>
        <p>You requested a password reset for your CampusPulse account.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Reset Your Password
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          Or copy and paste this link into your browser:<br/>
          <a href="${resetUrl}" style="color: #4f46e5;">${resetUrl}</a>
        </p>
        <p style="font-size: 12px; color: #ef4444; margin-top: 16px;">
          Note: This password reset link is valid for 10 minutes only.
        </p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0 16px 0;" />
        <p style="font-size: 11px; color: #94a3b8;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  };

  return mailClient.sendMail(mailOptions);
};

module.exports = {
  sendPasswordResetEmail,
};

