const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;
const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));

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
        <p>Hello <strong>${escapeHtml(userName)}</strong>,</p>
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

/**
 * Send SLA Escalation Email
 * @param {string} toEmail - recipient email
 * @param {string} userName - recipient name
 * @param {object} complaint - Complaint document (populated)
 * @param {number} escalationLevel - current escalation level after increment
 */
const sendEscalationEmail = async (toEmail, userName, complaint, escalationLevel) => {
  const mailClient = getTransporter();
  const complaintUrl = `${env.CLIENT_URL}/complaints/${complaint._id}`;

  const levelLabel =
    escalationLevel === 1
      ? 'Staff Supervisor'
      : escalationLevel === 2
      ? 'HOD / Warden'
      : 'Campus Administrator';

  const priorityColor =
    complaint.priority === 'Critical'
      ? '#dc2626'
      : complaint.priority === 'High'
      ? '#ea580c'
      : complaint.priority === 'Medium'
      ? '#d97706'
      : '#65a30d';

  const mailOptions = {
    from: env.SMTP.FROM,
    to: toEmail,
    subject: `[CampusPulse] ⚠️ SLA Breach – Escalation Level ${escalationLevel}: ${complaint.title}`,
    text: `Hello ${userName},\n\nA complaint has breached its SLA deadline and has been escalated to Level ${escalationLevel} (${levelLabel}).\n\nComplaint: ${complaint.title}\nCategory: ${complaint.category}\nPriority: ${complaint.priority}\nLocation: ${complaint.location?.building}, Floor ${complaint.location?.floor}, Room ${complaint.location?.room}\nStatus: ${complaint.status}\nEscalation Level: ${escalationLevel}\n\nPlease log in to CampusPulse and take immediate action:\n${complaintUrl}\n\nRegards,\nCampusPulse Auto-Escalation System`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f46e5; margin-bottom: 4px;">CampusPulse</h2>
        <p style="font-size: 13px; color: #64748b; margin-top: 0;">Smart Campus Issue &amp; Resource Tracker</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 12px 0;" />

        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px;">
          <p style="margin: 0; font-weight: bold; color: #dc2626; font-size: 15px;">
            ⚠️ SLA Breach — Escalation Level ${escalationLevel} (${levelLabel})
          </p>
        </div>

        <p>Hello <strong>${userName}</strong>,</p>
        <p>The following complaint has breached its SLA deadline and requires your immediate attention:</p>

        <table style="width:100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="background: #f8fafc;">
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; width: 40%;">Complaint Title</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(complaint.title)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; background: #f8fafc;">Category</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(complaint.category)}</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0;">Priority</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">
              <span style="color: ${priorityColor}; font-weight: bold;">${escapeHtml(complaint.priority)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; background: #f8fafc;">Location</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">
              ${escapeHtml(complaint.location?.building || '-')}, Floor ${escapeHtml(complaint.location?.floor || '-')}, Room ${escapeHtml(complaint.location?.room || '-')}
            </td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0;">Current Status</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(complaint.status)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; background: #f8fafc;">Escalation Level</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; color: #dc2626; font-weight: bold;">Level ${escalationLevel} — ${levelLabel}</td>
          </tr>
        </table>

        <p style="margin: 24px 0;">
          <a href="${complaintUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            View &amp; Resolve Complaint
          </a>
        </p>

        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 11px; color: #94a3b8;">
          This is an automated message from the CampusPulse SLA escalation system. Please do not reply to this email.
        </p>
      </div>
    `,
  };

  return mailClient.sendMail(mailOptions);
};

/**
 * Send Booking Status Email (Approved / Rejected)
 */
const sendBookingStatusEmail = async (toEmail, userName, booking, status) => {
  const mailClient = getTransporter();
  const bookingUrl = `${env.CLIENT_URL}/student/my-bookings`;
  const isApproved = status === 'Approved';

  const mailOptions = {
    from: env.SMTP.FROM,
    to: toEmail,
    subject: `[CampusPulse] Booking ${status}: ${booking.resourceName || 'Resource'}`,
    text: `Hello ${userName},\n\nYour booking request has been ${status.toLowerCase()}.\n\nResource: ${booking.resourceName}\nDate: ${booking.date}\nTime: ${booking.startTime} – ${booking.endTime}\nPurpose: ${booking.purpose}\n\nView your bookings: ${bookingUrl}\n\nRegards,\nCampusPulse Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f46e5; margin-bottom: 4px;">CampusPulse</h2>
        <p style="font-size: 13px; color: #64748b; margin-top: 0;">Smart Campus Issue &amp; Resource Tracker</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 12px 0;" />

        <div style="background: ${isApproved ? '#f0fdf4' : '#fef2f2'}; border-left: 4px solid ${isApproved ? '#16a34a' : '#dc2626'}; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px;">
          <p style="margin: 0; font-weight: bold; color: ${isApproved ? '#16a34a' : '#dc2626'}; font-size: 15px;">
            ${isApproved ? '✅' : '❌'} Booking ${status}
          </p>
        </div>

        <p>Hello <strong>${userName}</strong>,</p>
        <p>Your resource booking request has been <strong>${status.toLowerCase()}</strong>.</p>

        <table style="width:100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="background: #f8fafc;">
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; width: 40%;">Resource</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${booking.resourceName || '–'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; background: #f8fafc;">Date</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${booking.date}</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0;">Time</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${booking.startTime} – ${booking.endTime}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: bold; border: 1px solid #e2e8f0; background: #f8fafc;">Purpose</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${booking.purpose}</td>
          </tr>
        </table>

        <p style="margin: 24px 0;">
          <a href="${bookingUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            View My Bookings
          </a>
        </p>

        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 11px; color: #94a3b8;">This is an automated message from CampusPulse. Please do not reply.</p>
      </div>
    `,
  };

  return mailClient.sendMail(mailOptions);
};

module.exports = {
  sendPasswordResetEmail,
  sendEscalationEmail,
  sendBookingStatusEmail,
};
