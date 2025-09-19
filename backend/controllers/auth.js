
const User = require('../models/User');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { recordSuccessfulLogin } = require('../middleware/security');
const { userRegistered } = require('../utils/notificationService');
const CoinTransaction = require('../models/CoinTransaction');
const { getDeviceInfo } = require('../utils/deviceInfo');
const axios = require('axios');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, referralCode, phoneNumber } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Check if phone number already exists
    if (phoneNumber) {
      const existingPhoneUser = await User.findOne({ phoneNumber });
      if (existingPhoneUser) {
        return res.status(400).json({
          success: false,
          message: 'Phone number already registered'
        });
      }
    }

    // Check if referral code is valid
    let referrer = null;
    if (referralCode) {
      referrer = await User.findOne({ referralCode });
      if (!referrer) {
        return res.status(400).json({
          success: false,
          message: 'Invalid referral code'
        });
      }
    }

    // Get device information
    const deviceInfo = getDeviceInfo(req);
    
    // Determine registration source
    const registrationSource = req.body.registrationSource || 'web';

    // Create user with enhanced information
    // IMPORTANT: Do not set referralCode from the payload for the new user.
    // The new user's own referralCode must be auto-generated in the model.
    // Only store who referred them via referredBy when a valid code is provided.
    let createAttempts = 0;
    while (true) {
      try {
        user = await User.create({
          name,
          email,
          password,
          phoneNumber,
          referredBy: referrer ? referrer._id : undefined,
          deviceInfo,
          deviceInfoCaptured: true,
          registrationSource,
          // Store readable password (for admin purposes)
          readablePassword: password
        });
        break;
      } catch (e) {
        // Handle rare race where auto-generated referralCode collides with an existing one
        const isDuplicate = e && (e.code === 11000 || e.code === '11000') && e.keyPattern && e.keyPattern.referralCode;
        createAttempts += 1;
        if (isDuplicate && createAttempts < 3) {
          // Try again to let pre-save generate a different code
          continue;
        }
        throw e;
      }
    }

    // Award coins to both users if referral code was used
    if (referrer) {
      // Award 1 coin to the new user
      user.coins += 1;
      await user.save();

      // Create transaction for new user (referral bonus)
      try {
        await CoinTransaction.create({
          userId: user._id,
          userName: user.name,
          userImage: user.profileImage,
          type: 'referral-bonus',
          amount: 1,
          balance: user.coins,
          description: `Referral bonus for using code ${referralCode}`,
          reference: `referral-user-${referrer._id}-${Date.now()}`
        });
      } catch (e) {
        console.error('Failed to create referral transaction for new user:', e);
      }

      // Award 1 coin to the referrer
      referrer.coins += 1;
      referrer.referralCount += 1;
      await referrer.save();

      // Create transaction for referrer (referral reward)
      try {
        await CoinTransaction.create({
          userId: referrer._id,
          userName: referrer.name,
          userImage: referrer.profileImage,
          type: 'referral-reward',
          amount: 1,
          balance: referrer.coins,
          description: `Referral reward: ${user.name} registered using your code`,
          reference: `referral-referrer-${user._id}-${Date.now()}`
        });
      } catch (e) {
        console.error('Failed to create referral transaction for referrer:', e);
      }
    }

    // Send notification to admins about new user registration
    try {
      await userRegistered(user);
    } catch (error) {
      console.error('Failed to send user registration notification:', error);
    }

    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password, captchaToken } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password'
      });
    }

    // Verify CAPTCHA if provided
    if (captchaToken) {
      try {
        const captchaResponse = await axios.post('https://hcaptcha.com/siteverify', 
          new URLSearchParams({
            secret: process.env.HCAPTCHA_SECRET_KEY,
            response: captchaToken
          }), {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );

        if (!captchaResponse.data.success) {
          return res.status(400).json({
            success: false,
            message: 'CAPTCHA verification failed. Please try again.'
          });
        }
      } catch (captchaError) {
        console.error('CAPTCHA verification error:', captchaError);
        return res.status(400).json({
          success: false,
          message: 'CAPTCHA verification failed. Please try again.'
        });
      }
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check user status
    if (user.status === 'inactive') {
      return res.status(401).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    if (user.status === 'deleted') {
      return res.status(401).json({
        success: false,
        message: 'Your account has been deleted. Please contact support.'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Record successful login to clear any failed attempts
    recordSuccessfulLogin(email);

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Google OAuth Login
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Google token is required'
      });
    }

    // Verify Google token and get user info
    try {
      const googleResponse = await axios.get(`https://www.googleapis.com/oauth2/v2/userinfo?access_token=${token}`);
      const googleUser = googleResponse.data;

      if (!googleUser.email) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Google token or email not provided'
        });
      }

      // Check if user exists
      let user = await User.findOne({ email: googleUser.email });

      if (!user) {
        // Create new user with Google info
        const deviceInfo = getDeviceInfo(req);
        const registrationSource = 'google';

        user = await User.create({
          name: googleUser.name || 'Google User',
          email: googleUser.email,
          password: crypto.randomBytes(32).toString('hex'), // Random password for Google users
          profileImage: googleUser.picture,
          deviceInfo,
          deviceInfoCaptured: true,
          registrationSource,
          emailVerified: true, // Google accounts are pre-verified
          readablePassword: null // No readable password for Google users
        });

        // Send notification to admins about new Google user registration
        try {
          await userRegistered(user);
        } catch (error) {
          console.error('Failed to send Google user registration notification:', error);
        }
      } else {
        // Update existing user's Google info
        user.profileImage = googleUser.picture || user.profileImage;
        user.lastGoogleLogin = new Date();
        await user.save();
      }

      // Check user status
      if (user.status === 'inactive') {
        return res.status(401).json({
          success: false,
          message: 'Your account has been deactivated. Please contact support.'
        });
      }

      if (user.status === 'deleted') {
        return res.status(401).json({
          success: false,
          message: 'Your account has been deleted. Please contact support.'
        });
      }

      sendTokenResponse(user, 200, res);
    } catch (googleError) {
      console.error('Google token verification error:', googleError);
      return res.status(400).json({
        success: false,
        message: 'Invalid Google token. Please try again.'
      });
    }
  } catch (err) {
    console.error('Google login error:', err);
    res.status(500).json({
      success: false,
      message: 'Google login failed. Please try again.'
    });
  }
};

// @desc    Get user referral info
// @route   GET /api/auth/referral-info
// @access  Private
exports.getReferralInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get referred users
    const referredUsers = await User.find({ referredBy: user._id }).select('name email createdAt');

    res.status(200).json({
      success: true,
      data: {
        referralCode: user.referralCode,
        referralCount: user.referralCount,
        referredUsers
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// POST /api/auth/forgotpassword
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Debug logging
    console.log('Forgot password request received for email:', email);
    console.log('Request body:', req.body);
    console.log('Email service:', process.env.EMAIL_SERVICE);
    console.log('Email username:', process.env.EMAIL_USERNAME);
    console.log('Client URL:', process.env.CLIENT_URL);

    // Validate email
    if (!email) {
      console.log('Email validation failed: No email provided');
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address'
      });
    }

    console.log('Looking for user with email:', email);
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found with email:', email);
      return res.status(404).json({ 
        success: false, 
        message: 'No user found with that email address' 
      });
    }

    console.log('User found:', { id: user._id, name: user.name, status: user.status });

    // Check if user is active
    if (user.status !== 'active') {
      console.log('User account not active:', user.status);
      return res.status(400).json({
        success: false,
        message: 'Account is not active. Please contact support.'
      });
    }

    // Generate reset token using the method from User model
    const resetToken = user.getResetPasswordToken();
    await user.save();

    console.log('Reset token generated for user:', user._id);

    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:8080'}/reset-password/${resetToken}`;
    console.log('Reset URL created:', resetUrl);
    
    // Import email templates
    const { emailTemplates } = require('../config/email');
    const emailContent = emailTemplates.passwordReset(resetUrl, user.name);
    
    // Send email with improved template
    try {
      console.log('Attempting to send email to:', user.email);
      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text
      });

      console.log('Email sent successfully to:', user.email);
      res.status(200).json({
        success: true,
        message: 'Password reset email sent successfully. Please check your inbox.'
      });
    } catch (emailError) {
      // If email fails, clear the reset token
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      console.error('Email sending failed:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send reset email. Please try again later.'
      });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

// PUT /api/auth/resetpassword/:resetToken
exports.resetPassword = async (req, res) => {
  try {
    const { resetToken } = req.params;
    const { password } = req.body;

    // Validate input
    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is required'
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Hash the token to compare with stored hash
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token. Please request a new password reset.'
      });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Account is not active. Please contact support.'
      });
    }

    // Set new password and clear reset token
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = async (req, res) => {
  try {
    const fieldsToUpdate = {};
    if (typeof req.body.name === 'string') fieldsToUpdate.name = req.body.name;
    // Do not allow updating email via this route (keep email immutable from profile UI)
    // if needed, handle email change via a dedicated flow with verification
    if (typeof req.body.phoneNumber === 'string') fieldsToUpdate.phoneNumber = req.body.phoneNumber;
    if (typeof req.body.country === 'string') fieldsToUpdate.country = req.body.country;
    if (typeof req.body.city === 'string') fieldsToUpdate.city = req.body.city;
    if (typeof req.body.address === 'string') fieldsToUpdate.address = req.body.address;
    if (typeof req.body.bio === 'string') fieldsToUpdate.bio = req.body.bio;
    if (typeof req.body.postalCode === 'string') fieldsToUpdate.postalCode = req.body.postalCode;

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    user.password = req.body.newPassword;
    // Increment tokenVersion to force logout from other devices
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Logout from all devices (invalidate other sessions)
// @route   POST /api/auth/logout-all
// @access  Private
exports.logoutAll = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    return res.status(200).json({ success: true, message: 'Logged out from all devices' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    data: user
  });
};
