const Settings = require('../models/Settings');
const User = require('../models/User');

// In-memory store for login attempts (in production, use Redis)
const loginAttempts = new Map();
const lockedAccounts = new Map();

// Get security settings
const getSecuritySettings = async () => {
  try {
    const settings = await Settings.findOne();
    return settings?.security || {
      loginAttempts: 5,
      sessionTimeout: 60,
      requireEmailVerification: true,
      allowPasswordReset: true,
      twoFactorAuth: false,
      enableRegistration: true,
      enableGuestComments: false
    };
  } catch (error) {
    console.error('Error fetching security settings:', error);
    return {
      loginAttempts: 5,
      sessionTimeout: 60,
      requireEmailVerification: true,
      allowPasswordReset: true,
      twoFactorAuth: false,
      enableRegistration: true,
      enableGuestComments: false
    };
  }
};

// Check if account is locked
const isAccountLocked = (email) => {
  const lockInfo = lockedAccounts.get(email);
  if (!lockInfo) return false;
  
  // Check if lock has expired (5 minutes)
  if (Date.now() - lockInfo.timestamp > 5 * 60 * 1000) {
    lockedAccounts.delete(email);
    loginAttempts.delete(email);
    return false;
  }
  
  return true;
};

// Record failed login attempt
const recordFailedAttempt = (email) => {
  const attempts = loginAttempts.get(email) || 0;
  const newAttempts = attempts + 1;
  loginAttempts.set(email, newAttempts);
  
  return newAttempts;
};

// Record successful login
const recordSuccessfulLogin = (email) => {
  loginAttempts.delete(email);
  lockedAccounts.delete(email);
};

// Login attempts middleware
const checkLoginAttempts = async (req, res, next) => {
  try {
    const { email } = req.body;
    const securitySettings = await getSecuritySettings();
    
    if (!email) {
      return next();
    }
    
    // Check if account is locked
    if (isAccountLocked(email)) {
      return res.status(429).json({
        success: false,
        message: `Account temporarily locked due to too many failed login attempts. Please try again in 5 minutes.`
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in checkLoginAttempts:', error);
    next();
  }
};

// Update login attempts after failed login
const updateLoginAttempts = async (req, res, next) => {
  try {
    const { email } = req.body;
    const securitySettings = await getSecuritySettings();
    
    if (!email) {
      return next();
    }
    
    const attempts = recordFailedAttempt(email);
    
    // If max attempts reached, lock account
    if (attempts >= securitySettings.loginAttempts) {
      lockedAccounts.set(email, { timestamp: Date.now() });
      return res.status(429).json({
        success: false,
        message: `Too many failed login attempts. Account locked for 5 minutes.`
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in updateLoginAttempts:', error);
    next();
  }
};

// Registration check middleware
const checkRegistrationEnabled = async (req, res, next) => {
  try {
    const securitySettings = await getSecuritySettings();
    
    if (!securitySettings.enableRegistration) {
      return res.status(403).json({
        success: false,
        message: 'User registration is currently disabled by administrator.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in checkRegistrationEnabled:', error);
    next();
  }
};

// Guest comments check middleware
const checkGuestComments = async (req, res, next) => {
  try {
    const securitySettings = await getSecuritySettings();
    
    if (!req.user && !securitySettings.enableGuestComments) {
      return res.status(403).json({
        success: false,
        message: 'Guest comments are disabled. Please login to comment.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in checkGuestComments:', error);
    next();
  }
};

// Email verification check middleware
const checkEmailVerification = async (req, res, next) => {
  try {
    const securitySettings = await getSecuritySettings();
    
    if (securitySettings.requireEmailVerification && req.user && !req.user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Email verification required. Please check your email and verify your account.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in checkEmailVerification:', error);
    next();
  }
};

// Password reset check middleware
const checkPasswordResetEnabled = async (req, res, next) => {
  try {
    const securitySettings = await getSecuritySettings();
    
    if (!securitySettings.allowPasswordReset) {
      return res.status(403).json({
        success: false,
        message: 'Password reset is currently disabled by administrator.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in checkPasswordResetEnabled:', error);
    next();
  }
};

module.exports = {
  checkLoginAttempts,
  updateLoginAttempts,
  recordSuccessfulLogin,
  checkRegistrationEnabled,
  checkGuestComments,
  checkEmailVerification,
  checkPasswordResetEnabled,
  getSecuritySettings
}; 