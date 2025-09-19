# Email Setup Guide for Password Reset

This guide will help you set up email functionality for password reset using various SMTP services.

## Option 1: Mailtrap (Recommended for Testing)

### Step 1: Create Mailtrap Account
1. Go to [Mailtrap.io](https://mailtrap.io)
2. Sign up for a free account
3. Go to your Inboxes
4. Click on "Show Credentials" for your default inbox

### Step 2: Environment Variables
Add these to your `.env` file:
```env
EMAIL_SERVICE=mailtrap
EMAIL_USERNAME=your_mailtrap_username
EMAIL_PASSWORD=your_mailtrap_password
EMAIL_FROM=noreply@blogwebsite.com
CLIENT_URL=http://localhost:8080
```

### Step 3: Test Email Setup
1. Start your backend server
2. Try the forgot password functionality
3. Check your Mailtrap inbox
4. You should see the password reset email there

## Option 2: Gmail SMTP (Production)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to Security
3. Enable 2-Step Verification

### Step 2: Generate App Password
1. Go to Google Account settings
2. Security > 2-Step Verification > App passwords
3. Select "Mail" as the app
4. Generate the password
5. Copy the generated password

### Step 3: Environment Variables
Add these to your `.env` file:
```env
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password-here
EMAIL_FROM=noreply@blogwebsite.com
CLIENT_URL=http://localhost:8080
```

## Option 3: Outlook/Hotmail SMTP

### Step 1: Enable App Passwords
1. Go to Microsoft Account settings
2. Security > Advanced security options
3. Create a new app password

### Step 2: Environment Variables
Add these to your `.env` file:
```env
EMAIL_SERVICE=outlook
EMAIL_USERNAME=your-email@outlook.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@blogwebsite.com
CLIENT_URL=http://localhost:8080
```

## Option 4: Yahoo Mail SMTP

### Step 1: Generate App Password
1. Go to Yahoo Account Security
2. Generate app-specific password

### Step 2: Environment Variables
Add these to your `.env` file:
```env
EMAIL_SERVICE=yahoo
EMAIL_USERNAME=your-email@yahoo.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@blogwebsite.com
CLIENT_URL=http://localhost:8080
```

## Complete Environment Variables Example

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blogdb
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d

# Email Configuration (Choose one service)
EMAIL_SERVICE=mailtrap
EMAIL_USERNAME=your_mailtrap_username
EMAIL_PASSWORD=your_mailtrap_password
EMAIL_FROM=noreply@blogwebsite.com

# URLs
CLIENT_URL=http://localhost:8080
BASE_URL=http://localhost:5000

# Google OAuth (if using)
VITE_GOOGLE_CLIENT_ID=your_actual_google_client_id
VITE_GOOGLE_CLIENT_SECRET=your_actual_google_client_secret
VITE_GOOGLE_REDIRECT_URI=http://localhost:8080/auth/google/callback

# HCaptcha (if using)
VITE_HCAPTCHA_SITE_KEY=your_actual_hcaptcha_site_key
VITE_HCAPTCHA_SECRET_KEY=your_actual_hcaptcha_secret_key
```

## Testing Email Setup

### 1. Backend Testing
```bash
cd backend
npm run dev
```

### 2. Test Forgot Password
1. Go to your frontend: `http://localhost:8080/forgot-password`
2. Enter a valid email address
3. Submit the form
4. Check your email inbox (or Mailtrap inbox)

### 3. Check Server Logs
Look for these messages in your backend console:
```
Email service: mailtrap
Email username: your_username
Email sent successfully: <message_id>
```

## Troubleshooting

### Common Issues:

1. **"No user found with that email address"**
   - Make sure the email exists in your database
   - Check if the user account is active
   - Verify the email format

2. **"Email could not be sent"**
   - Check your environment variables
   - Verify email service credentials
   - Check network connectivity

3. **"Authentication failed"**
   - For Gmail: Use App Password, not regular password
   - For Mailtrap: Use credentials from Mailtrap dashboard
   - Check if 2FA is enabled (for Gmail)

4. **"Connection timeout"**
   - Check firewall settings
   - Verify SMTP port (2525 for Mailtrap, 587 for Gmail)
   - Try different email service

### Debug Steps:

1. **Check Environment Variables**
   ```bash
   # In your backend directory
   node -e "console.log(process.env.EMAIL_SERVICE, process.env.EMAIL_USERNAME)"
   ```

2. **Test Email Configuration**
   ```bash
   # Add this to your auth controller temporarily
   console.log('Email config:', {
     service: process.env.EMAIL_SERVICE,
     username: process.env.EMAIL_USERNAME,
     from: process.env.EMAIL_FROM
   });
   ```

3. **Check Database**
   ```bash
   # Verify user exists
   db.users.findOne({email: "test@example.com"})
   ```

## Production Considerations

1. **Use Environment-Specific Configs**
   - Development: Mailtrap
   - Staging: Gmail with test account
   - Production: Professional email service

2. **Email Templates**
   - Customize templates in `backend/config/email.js`
   - Add your branding
   - Test on different email clients

3. **Rate Limiting**
   - Implement rate limiting for forgot password
   - Prevent email spam

4. **Monitoring**
   - Log email sending success/failure
   - Monitor email delivery rates
   - Set up alerts for failures
