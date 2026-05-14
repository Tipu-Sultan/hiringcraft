import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_FROM,
    pass: process.env.EMAIL_PASS,
  },
});

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HiringCraft</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f0f13; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #1a1a24; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a3a; }
    .header { background: linear-gradient(135deg, #6c63ff, #e040fb); padding: 32px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
    .header span { color: rgba(255,255,255,0.8); font-size: 14px; }
    .body { padding: 36px; color: #c0c0d0; line-height: 1.7; }
    .body h2 { color: #ffffff; font-size: 22px; margin-top: 0; }
    .highlight { background: #252535; border-left: 4px solid #6c63ff; padding: 16px 20px; border-radius: 8px; margin: 20px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #6c63ff, #e040fb); color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 50px; font-weight: 700; margin: 20px 0; font-size: 15px; }
    .otp { font-size: 42px; font-weight: 900; color: #6c63ff; letter-spacing: 12px; text-align: center; padding: 20px; background: #252535; border-radius: 12px; margin: 20px 0; }
    .footer { padding: 24px; text-align: center; color: #666; font-size: 13px; border-top: 1px solid #2a2a3a; }
    .tag { display: inline-block; background: #252535; color: #6c63ff; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin: 4px; }
    .status-badge { display: inline-block; padding: 8px 20px; border-radius: 50px; font-weight: 700; font-size: 14px; }
    .status-accepted { background: #0d2d1a; color: #4caf50; border: 1px solid #4caf50; }
    .status-rejected { background: #2d0d0d; color: #f44336; border: 1px solid #f44336; }
    .status-interview { background: #1a1a2d; color: #6c63ff; border: 1px solid #6c63ff; }
    .status-pending { background: #2d2a0d; color: #ffc107; border: 1px solid #ffc107; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⚡ HiringCraft</h1>
      <span>Your Career, Crafted.</span>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© 2024 HiringCraft. All rights reserved.</p>
      <p>This is an automated message, please do not reply directly.</p>
    </div>
  </div>
</body>
</html>
`;

export async function sendEmail({ to, subject, html }) {
  try {
    await transporter.sendMail({
      from: `"HiringCraft" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendOTPEmail(email, otp, name) {
  return sendEmail({
    to: email,
    subject: '🔐 Verify Your HiringCraft Account',
    html: baseTemplate(`
      <h2>Welcome to HiringCraft, ${name}! 👋</h2>
      <p>Thanks for joining HiringCraft — where careers are crafted with precision. To complete your registration, please verify your email address using the OTP below:</p>
      <div class="otp">${otp}</div>
      <div class="highlight">
        ⏰ This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.
      </div>
      <p>If you didn't create an account, you can safely ignore this email.</p>
    `),
  });
}

export async function sendWelcomeEmail(email, name, role) {
  const roleText = role === 'employer' ? 'Start posting jobs and finding your perfect team!' : 'Start exploring thousands of opportunities tailored for you!';
  return sendEmail({
    to: email,
    subject: '🎉 Welcome to HiringCraft!',
    html: baseTemplate(`
      <h2>Your account is verified, ${name}! 🎊</h2>
      <p>You're now part of the HiringCraft community. ${roleText}</p>
      <div class="highlight">
        <strong>Your Role:</strong> <span class="tag">${role.charAt(0).toUpperCase() + role.slice(1)}</span>
      </div>
      <center><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="btn">Go to Dashboard →</a></center>
    `),
  });
}

export async function sendJobApplicationEmail(email, applicantName, jobTitle, companyName) {
  return sendEmail({
    to: email,
    subject: `✅ Application Submitted: ${jobTitle}`,
    html: baseTemplate(`
      <h2>Application Submitted Successfully!</h2>
      <p>Hi <strong>${applicantName}</strong>, your application has been received.</p>
      <div class="highlight">
        <strong>Position:</strong> ${jobTitle}<br/>
        <strong>Company:</strong> ${companyName}<br/>
        <strong>Status:</strong> <span class="status-badge status-pending">Under Review</span>
      </div>
      <p>The employer will review your profile and get back to you. You can track your application status in your dashboard.</p>
      <center><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications" class="btn">Track Application →</a></center>
    `),
  });
}

export async function sendApplicationStatusEmail(email, applicantName, jobTitle, companyName, status, message) {
  const statusConfig = {
    accepted: { badge: 'status-accepted', text: 'Accepted 🎉', emoji: '🎉' },
    rejected: { badge: 'status-rejected', text: 'Not Selected', emoji: '😔' },
    interview: { badge: 'status-interview', text: 'Interview Scheduled 📅', emoji: '📅' },
    shortlisted: { badge: 'status-interview', text: 'Shortlisted ⭐', emoji: '⭐' },
  };
  const config = statusConfig[status] || { badge: 'status-pending', text: status, emoji: '📋' };

  return sendEmail({
    to: email,
    subject: `${config.emoji} Application Update: ${jobTitle}`,
    html: baseTemplate(`
      <h2>Application Status Update</h2>
      <p>Hi <strong>${applicantName}</strong>, there's an update on your application!</p>
      <div class="highlight">
        <strong>Position:</strong> ${jobTitle}<br/>
        <strong>Company:</strong> ${companyName}<br/>
        <strong>Status:</strong> <span class="status-badge ${config.badge}">${config.text}</span>
      </div>
      ${message ? `<div class="highlight"><strong>Message from Employer:</strong><br/>${message}</div>` : ''}
      <center><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications" class="btn">View Details →</a></center>
    `),
  });
}

export async function sendInterviewScheduleEmail(email, applicantName, jobTitle, companyName, interviewDetails) {
  return sendEmail({
    to: email,
    subject: `📅 Interview Scheduled: ${jobTitle}`,
    html: baseTemplate(`
      <h2>Your Interview is Scheduled! 🎯</h2>
      <p>Congratulations <strong>${applicantName}</strong>! You've been shortlisted for an interview.</p>
      <div class="highlight">
        <strong>Position:</strong> ${jobTitle}<br/>
        <strong>Company:</strong> ${companyName}<br/>
        <strong>Date & Time:</strong> ${interviewDetails.dateTime}<br/>
        <strong>Mode:</strong> ${interviewDetails.mode}<br/>
        ${interviewDetails.location ? `<strong>Location/Link:</strong> ${interviewDetails.location}` : ''}
      </div>
      <p>Please confirm your availability and prepare accordingly. Best of luck! 💪</p>
      <center><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications" class="btn">View Interview Details →</a></center>
    `),
  });
}

export async function sendPasswordResetEmail(email, name, resetToken) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;
  return sendEmail({
    to: email,
    subject: '🔑 Reset Your HiringCraft Password',
    html: baseTemplate(`
      <h2>Password Reset Request</h2>
      <p>Hi <strong>${name}</strong>, we received a request to reset your password.</p>
      <div class="highlight">
        ⏰ This link is valid for <strong>1 hour</strong> only.
      </div>
      <center><a href="${resetUrl}" class="btn">Reset Password →</a></center>
      <p>If you didn't request a password reset, please ignore this email. Your account is safe.</p>
    `),
  });
}

export async function sendJobPostedEmail(email, employerName, jobTitle) {
  return sendEmail({
    to: email,
    subject: `📢 Job Posted: ${jobTitle}`,
    html: baseTemplate(`
      <h2>Your Job is Live! 🚀</h2>
      <p>Hi <strong>${employerName}</strong>, your job posting is now live on HiringCraft.</p>
      <div class="highlight">
        <strong>Position:</strong> ${jobTitle}<br/>
        <strong>Status:</strong> <span class="tag">Active</span>
      </div>
      <center><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/employer/jobs" class="btn">Manage Job →</a></center>
    `),
  });
}

export async function sendAccountBlockedEmail(email, name, reason) {
  return sendEmail({
    to: email,
    subject: '⚠️ HiringCraft Account Action Required',
    html: baseTemplate(`
      <h2>Account Suspended</h2>
      <p>Hi <strong>${name}</strong>, your account has been suspended by our admin team.</p>
      <div class="highlight">
        <strong>Reason:</strong> ${reason || 'Violation of HiringCraft Terms of Service'}
      </div>
      <p>If you believe this is a mistake, please contact our support team.</p>
    `),
  });
}
