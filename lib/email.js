import nodemailer from 'nodemailer';

let transporter = null;

export const initializeEmailTransporter = () => {
  if (transporter) return transporter;

  // Check if email configuration is available
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    console.warn('Email service not configured. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS environment variables.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: parseInt(smtpPort),
    secure: smtpPort === '465', // true for 465, false for other ports
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return transporter;
};

export const sendContactEmail = async (contactData) => {
  const emailTransporter = initializeEmailTransporter();
  const { name, email, subject, message } = contactData;
  const adminEmail = process.env.ADMIN_EMAIL || 'support@dspsystem.gov.lk';
  const smtpUser = process.env.SMTP_USER || `no-reply@${(process.env.SMTP_DOMAIN || 'dspsystem.gov.lk')}`;

  if (!emailTransporter) {
    console.log('Email not configured. Contact form received but not sent:', contactData);
    return {
      success: true,
      message: 'Your message has been received. We will contact you soon.',
      note: 'Email service not configured'
    };
  }

  try {
    // Send email to admin
    await emailTransporter.sendMail({
      from: smtpUser,
      to: adminEmail,
      subject: `New Contact Form Submission: ${subject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>From:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
      text: `New Contact Form Submission\n\nFrom: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
    });

    // Send confirmation email to user
    await emailTransporter.sendMail({
      from: smtpUser,
      to: email,
      subject: 'We received your message - Divisional Secretariat Permit System',
      html: `
        <h2>Thank You for Contacting Us</h2>
        <p>Dear ${name},</p>
        <p>We have received your message and will get back to you as soon as possible.</p>
        <p><strong>Your Message Details:</strong></p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
        <hr>
        <p>Best regards,<br>Divisional Secretariat Office</p>
      `,
      text: `Thank You for Contacting Us\n\nDear ${name},\n\nWe have received your message and will get back to you as soon as possible.\n\nYour Message Details:\nSubject: ${subject}\n\nMessage:\n${message}\n\n---\nBest regards,\nDivisional Secretariat Office`,
    });

    return {
      success: true,
      message: 'Your message has been received. We will contact you soon.',
    };
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

export async function sendOTP(email, otp) {
  const transporter = initializeEmailTransporter();
  const expiresMinutes = 10;

  if (!transporter) {
    console.log(`OTP for ${email}: ${otp} (email service not configured)`);
    return { success: true, note: 'Email service not configured' };
  }

  const from = process.env.SMTP_USER || `no-reply@${(process.env.SMTP_DOMAIN || 'dspsystem.gov.lk')}`;
  const subject = 'Your OTP for Divisional Secretariat Permit System';
  const html = `
    <p>Your one-time password (OTP) is <strong>${otp}</strong>.</p>
    <p>This code will expire in ${expiresMinutes} minutes. If you did not request this, please ignore this email.</p>
  `;
  const text = `Your one-time password (OTP) is ${otp}. It expires in ${expiresMinutes} minutes.`;

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject,
      text,
      html,
    });
    console.log(`Sent OTP to ${email}`);
    return { success: true };
  } catch (err) {
    console.error('Failed to send OTP email:', err);
    throw err;
  }
}
