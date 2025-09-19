// Free CAPTCHA Service Configuration using hCaptcha
// FREE SETUP INSTRUCTIONS:
// 1. Go to https://www.hcaptcha.com/
// 2. Sign up for a free account
// 3. Create a new site
// 4. Copy your Site Key and Secret Key
// 5. Add your domain (localhost for development)

export const CAPTCHA_CONFIG = {
  // Replace with your actual hCaptcha credentials
  SITE_KEY: import.meta.env.VITE_HCAPTCHA_SITE_KEY || 'your-hcaptcha-site-key-here',
  SECRET_KEY: import.meta.env.VITE_HCAPTCHA_SECRET_KEY || 'your-hcaptcha-secret-key-here',
  
  // hCaptcha endpoints
  VERIFY_URL: 'https://hcaptcha.com/siteverify',
  
  // Theme options
  THEME: 'light' as 'light' | 'dark',
  
  // Size options
  SIZE: 'normal' as 'normal' | 'compact' | 'invisible'
};

// Verify CAPTCHA token
export const verifyCaptchaToken = async (token: string) => {
  const response = await fetch(CAPTCHA_CONFIG.VERIFY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      secret: CAPTCHA_CONFIG.SECRET_KEY,
      response: token,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to verify CAPTCHA');
  }

  const result = await response.json();
  return result.success;
};

// Generate CAPTCHA script tag
export const loadCaptchaScript = () => {
  return new Promise<void>((resolve) => {
    if (window.hcaptcha) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.hcaptcha.com/1/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
};

// Render CAPTCHA widget
export const renderCaptcha = (elementId: string, callback: (token: string) => void) => {
  if (!window.hcaptcha) {
    throw new Error('hCaptcha not loaded');
  }

  return window.hcaptcha.render(elementId, {
    sitekey: CAPTCHA_CONFIG.SITE_KEY,
    theme: CAPTCHA_CONFIG.THEME,
    size: CAPTCHA_CONFIG.SIZE,
    callback: callback,
    'expired-callback': () => {
      console.log('CAPTCHA expired');
    },
    'error-callback': () => {
      console.log('CAPTCHA error');
    }
  });
};

// Reset CAPTCHA widget
export const resetCaptcha = (widgetId: string) => {
  if (window.hcaptcha) {
    window.hcaptcha.reset(widgetId);
  }
};

// Get CAPTCHA response
export const getCaptchaResponse = (widgetId: string) => {
  if (window.hcaptcha) {
    return window.hcaptcha.getResponse(widgetId);
  }
  return '';
};

// Environment variables setup instructions:
/*
Create a .env file in your project root with:

VITE_HCAPTCHA_SITE_KEY=your_actual_site_key
VITE_HCAPTCHA_SECRET_KEY=your_actual_secret_key

For production, update the domain in your hCaptcha dashboard.

Note: In Vite, environment variables must be prefixed with VITE_ to be exposed to the client.
*/

// TypeScript declarations
declare global {
  interface Window {
    hcaptcha: {
      render: (elementId: string, options: any) => string;
      reset: (widgetId: string) => void;
      getResponse: (widgetId: string) => string;
      execute: (widgetId: string) => void;
    };
  }
}
