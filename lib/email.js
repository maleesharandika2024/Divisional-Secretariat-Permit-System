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
  
  if (!emailTransporter) {
    console.log('Email not configured. Contact form received but not sent:', contactData);
    return {
      success: true,
      message: 'Your message has been received. We will contact you soon.',
      note: 'Email service not configured'
    };
  }

  const { name, email, subject, message } = contactData;
  const adminEmail = process.env.ADMIN_EMAIL || 'support@dspsystem.gov.lk';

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
      text: `
New Contact Form Submission

From: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
      `,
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
      text: `
Thank You for Contacting Us

Dear ${name},

We have received your message and will get back to you as soon as possible.

Your Message Details:
Subject: ${subject}

Message:
${message}

---
Best regards,
Divisional Secretariat Office
      `,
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
