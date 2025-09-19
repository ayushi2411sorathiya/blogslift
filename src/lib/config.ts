
// Configuration file for API endpoints and environment variables

// API configuration
export const API_CONFIG = {
  // Base URL for API calls
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  
  // Timeout for API calls in milliseconds
  TIMEOUT: 30000,
  
  // Whether to include credentials (cookies, etc.) with API requests
  WITH_CREDENTIALS: true
};

// Authentication configuration
export const AUTH_CONFIG = {
  // Name of the token stored in localStorage
  TOKEN_KEY: 'token',
  
  // Name of the user data stored in localStorage
  USER_KEY: 'blogUser',
  
  // Token expiration time in milliseconds (default: 1 day)
  TOKEN_EXPIRY: 24 * 60 * 60 * 1000
};

// Application configuration
export const APP_CONFIG = {
  // Application name
  APP_NAME: 'Blog Platform',
  
  // Default page size for pagination
  DEFAULT_PAGE_SIZE: 10,
  
  // Minimum number of coins required for withdrawal
  MIN_WITHDRAWAL_COINS: 300,
  
  // Coin to USD conversion rate
  COIN_TO_USD_RATE: 0.10
};

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_COMMENTS: true,
  ENABLE_SOCIAL_SHARING: true,
  ENABLE_EBOOK_MARKETPLACE: true,
  ENABLE_ADVERTISING: true
};

export default {
  API: API_CONFIG,
  AUTH: AUTH_CONFIG,
  APP: APP_CONFIG,
  FEATURES: FEATURE_FLAGS
};
