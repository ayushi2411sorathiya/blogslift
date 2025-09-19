// Google OAuth Configuration
// FREE SETUP INSTRUCTIONS:
// 1. Go to https://console.developers.google.com/
// 2. Create a new project or select existing one
// 3. Enable Google+ API and Google OAuth2 API
// 4. Go to Credentials > Create Credentials > OAuth 2.0 Client IDs
// 5. Choose "Web application" as application type
// 6. Add authorized origins: http://localhost:3000 (for development)
// 7. Add authorized redirect URIs: http://localhost:3000/auth/google/callback
// 8. Copy the Client ID and Client Secret

export const GOOGLE_CONFIG = {
  // Replace with your actual Google OAuth credentials
  CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id-here',
  CLIENT_SECRET: import.meta.env.VITE_GOOGLE_CLIENT_SECRET || 'your-google-client-secret-here',
  
  // OAuth endpoints
  AUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
  TOKEN_URL: 'https://oauth2.googleapis.com/token',
  USER_INFO_URL: 'https://www.googleapis.com/oauth2/v2/userinfo',
  
  // Scopes for user data
  SCOPES: [
    'openid',
    'profile',
    'email'
  ].join(' '),
  
  // Redirect URI (must match what you set in Google Console)
  REDIRECT_URI: import.meta.env.VITE_GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback'
};

// Generate Google OAuth URL
export const generateGoogleAuthURL = (state?: string) => {
  const params = new URLSearchParams({
    client_id: GOOGLE_CONFIG.CLIENT_ID,
    redirect_uri: GOOGLE_CONFIG.REDIRECT_URI,
    scope: GOOGLE_CONFIG.SCOPES,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent'
  });
  
  if (state) {
    params.append('state', state);
  }
  
  return `${GOOGLE_CONFIG.AUTH_URL}?${params.toString()}`;
};

// Exchange authorization code for access token
export const exchangeCodeForToken = async (code: string) => {
  const response = await fetch(GOOGLE_CONFIG.TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: GOOGLE_CONFIG.CLIENT_ID,
      client_secret: GOOGLE_CONFIG.CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: GOOGLE_CONFIG.REDIRECT_URI,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to exchange code for token');
  }

  return response.json();
};

// Get user information from Google
export const getGoogleUserInfo = async (accessToken: string) => {
  const response = await fetch(GOOGLE_CONFIG.USER_INFO_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get user info');
  }

  return response.json();
};

// Environment variables setup instructions:
/*
Create a .env file in your project root with:

VITE_GOOGLE_CLIENT_ID=your_actual_client_id
VITE_GOOGLE_CLIENT_SECRET=your_actual_client_secret
VITE_GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

For production, update the redirect URI to your actual domain.

Note: In Vite, environment variables must be prefixed with VITE_ to be exposed to the client.
*/
