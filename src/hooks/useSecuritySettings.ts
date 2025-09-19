import { useSettings } from '@/context/SettingsContext';

export const useSecuritySettings = () => {
  const { settings } = useSettings();
  
  const securitySettings = settings?.security || {
    loginAttempts: 5,
    sessionTimeout: 60,
    requireEmailVerification: true,
    allowPasswordReset: true,
    twoFactorAuth: false,
    enableRegistration: true,
    enableGuestComments: false
  };

  return {
    ...securitySettings,
    isRegistrationEnabled: securitySettings.enableRegistration,
    isPasswordResetEnabled: securitySettings.allowPasswordReset,
    isGuestCommentsEnabled: securitySettings.enableGuestComments,
    isEmailVerificationRequired: securitySettings.requireEmailVerification,
    isTwoFactorAuthEnabled: securitySettings.twoFactorAuth
  };
}; 