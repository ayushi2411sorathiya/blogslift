const nodemailer = require('nodemailer');

// Email configuration - supports multiple services
const getEmailConfig = () => {
  const emailService = process.env.EMAIL_SERVICE || 'gmail';
  
  // Mailtrap configuration for testing
  if (emailService === 'mailtrap') {
    return {
      host: 'sandbox.smtp.mailtrap.io',
      port: 2525,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      },
      secure: false, // true for 465, false for other ports
      tls: {
        rejectUnauthorized: false
      }
    };
  }
  
  // Gmail configuration
  if (emailService === 'gmail') {
    return {
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD // Use App Password for Gmail
      },
      tls: {
        rejectUnauthorized: false
      }
    };
  }
  
  // Outlook/Hotmail configuration
  if (emailService === 'outlook') {
    return {
      service: 'outlook',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    };
  }
  
  // Yahoo configuration
  if (emailService === 'yahoo') {
    return {
      service: 'yahoo',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    };
  }
  
  // Default to Gmail
  return {
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: false
    }
  };
};

// Create transporter
const createTransporter = () => {
  const config = getEmailConfig();

  return nodemailer.createTransport(config);
};

// Email templates
const emailTemplates = {
  passwordReset: (resetUrl, userName) => ({
    subject: '🔐 Password Reset Request - Radiant Blog Oasis',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Request</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
          }
          .content {
            padding: 30px;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            font-weight: bold;
            text-align: center;
          }
          .warning {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 14px;
            padding: 20px;
            background: #f8f9fa;
          }
          .link {
            word-break: break-all;
            color: #667eea;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName || 'there'}!</h2>
            <p>You requested a password reset for your Radiant Blog Oasis account. Please click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="${resetUrl}" class="link">${resetUrl}</a></p>
            
            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul>
                <li>This link will expire in 10 minutes</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>For security, this link can only be used once</li>
              </ul>
            </div>
            
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>This email was sent from your Radiant Blog Oasis account.</p>
            <p>© ${new Date().getFullYear()} Radiant Blog Oasis. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Hello ${userName || 'there'}!

You requested a password reset for your Radiant Blog Oasis account. Please click the link below to reset your password:

${resetUrl}

This link will expire in 10 minutes. If you didn't request this reset, please ignore this email.

Best regards,
Radiant Blog Oasis Team`
  })
};

module.exports = {
  createTransporter,
  emailTemplates,
  getEmailConfig
};
