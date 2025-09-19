
const express = require('express');
const {
  register,
  login,
  googleLogin,
  getMe,
  getReferralInfo,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword,
  logoutAll
} = require('../controllers/auth');
const { protect } = require('../middleware/auth');
const {
  checkLoginAttempts,
  updateLoginAttempts,
  checkRegistrationEnabled,
  checkPasswordResetEnabled
} = require('../middleware/security');

const router = express.Router();

router.post('/register', checkRegistrationEnabled, register);
router.post('/login', checkLoginAttempts, login, updateLoginAttempts);
router.post('/google', googleLogin);
router.get('/me', protect, getMe);
router.get('/referral-info', protect, getReferralInfo);
router.post('/forgotpassword', checkPasswordResetEnabled, forgotPassword);
router.put('/resetpassword/:resetToken', checkPasswordResetEnabled, resetPassword);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);
router.post('/logout-all', protect, logoutAll);

module.exports = router;
