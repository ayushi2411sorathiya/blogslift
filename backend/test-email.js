const dotenv = require('dotenv');
const { createTransporter } = require('./config/email');

// Load environment variables
dotenv.config();

const testEmail = async () => {
  try {
    console.log('=== Email Configuration Test ===');
    console.log('Email Service:', process.env.EMAIL_SERVICE);
    console.log('Email Username:', process.env.EMAIL_USERNAME);
    console.log('Email From:', process.env.EMAIL_FROM);
    console.log('Client URL:', process.env.CLIENT_URL);
    
    // Create transporter
    const transporter = createTransporter();
    
    // Test email
    const testEmail = {
      from: `"Test" <${process.env.EMAIL_USERNAME}>`,
      to: process.env.EMAIL_USERNAME, // Send to yourself for testing
      subject: 'Test Email from Blog Backend',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email to verify your email configuration.</p>
        <p>If you receive this email, your email setup is working correctly!</p>
        <p>Time: ${new Date().toISOString()}</p>
      `,
      text: 'This is a test email to verify your email configuration.'
    };
    
    console.log('\nSending test email...');
    const info = await transporter.sendMail(testEmail);
    
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    
    if (process.env.EMAIL_SERVICE === 'mailtrap') {
      console.log('\n📧 Check your Mailtrap inbox to see the test email');
      console.log('🔗 Go to: https://mailtrap.io/inboxes');
    } else {
      console.log('\n📧 Check your email inbox to see the test email');
    }
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('Full error:', error);
    
    // Common error solutions
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Authentication Error Solutions:');
      console.log('1. Check your EMAIL_USERNAME and EMAIL_PASSWORD');
      console.log('2. For Gmail: Use App Password, not regular password');
      console.log('3. For Mailtrap: Use credentials from Mailtrap dashboard');
    }
    
    if (error.code === 'ECONNECTION') {
      console.log('\n🔧 Connection Error Solutions:');
      console.log('1. Check your internet connection');
      console.log('2. Verify firewall settings');
      console.log('3. Check if SMTP port is blocked');
    }
  }
};

// Run the test
testEmail();
