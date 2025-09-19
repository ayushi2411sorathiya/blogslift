const UAParser = require('ua-parser-js');

/**
 * Extract comprehensive device and system information from request
 * @param {Object} req - Express request object
 * @returns {Object} Device and system information
 */
const getDeviceInfo = (req) => {
  const userAgent = req.headers['user-agent'] || '';
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  
  // Get IP address
  const ip = req.ip || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress || 
             req.connection.socket?.remoteAddress ||
             req.headers['x-forwarded-for']?.split(',')[0] ||
             req.headers['x-real-ip'] ||
             'unknown';

  // Get referrer
  const referrer = req.headers.referer || req.headers.referrer || 'direct';

  // Get language preferences
  const acceptLanguage = req.headers['accept-language'] || 'unknown';

  // Get timezone offset (if available from frontend)
  const timezone = req.body.timezone || 'unknown';

  // Get screen resolution (if available from frontend)
  const screenResolution = req.body.screenResolution || 'unknown';

  // Get color depth (if available from frontend)
  const colorDepth = req.body.colorDepth || 'unknown';

  // Get platform details
  const platform = {
    name: result.os.name || 'unknown',
    version: result.os.version || 'unknown',
    architecture: req.body.architecture || 'unknown'
  };

  // Get browser details
  const browser = {
    name: result.browser.name || 'unknown',
    version: result.browser.version || 'unknown',
    engine: result.engine.name || 'unknown'
  };

  // Get device details
  const device = {
    type: result.device.type || 'desktop',
    model: result.device.model || 'unknown',
    vendor: result.device.vendor || 'unknown'
  };

  // Get network information (if available from frontend)
  const network = {
    connectionType: req.body.connectionType || 'unknown',
    effectiveType: req.body.effectiveType || 'unknown'
  };

  // Get canvas fingerprint (if available from frontend)
  const canvasFingerprint = req.body.canvasFingerprint || 'unknown';

  // Get audio fingerprint (if available from frontend)
  const audioFingerprint = req.body.audioFingerprint || 'unknown';

  // Get installed fonts (if available from frontend)
  const installedFonts = req.body.installedFonts || [];

  // Get hardware concurrency
  const hardwareConcurrency = req.body.hardwareConcurrency || 'unknown';

  // Get device memory
  const deviceMemory = req.body.deviceMemory || 'unknown';

  // Get battery info (if available from frontend)
  const batteryInfo = {
    level: req.body.batteryLevel || 'unknown',
    charging: req.body.batteryCharging || 'unknown'
  };

  // Get geolocation (if available from frontend)
  const geolocation = {
    latitude: req.body.latitude || 'unknown',
    longitude: req.body.longitude || 'unknown',
    accuracy: req.body.locationAccuracy || 'unknown'
  };

  // Get session storage info
  const sessionInfo = {
    sessionId: req.body.sessionId || 'unknown',
    sessionStart: new Date().toISOString()
  };

  // Get security headers info
  const securityHeaders = {
    dnt: req.headers['dnt'] || 'unknown',
    secFetchDest: req.headers['sec-fetch-dest'] || 'unknown',
    secFetchMode: req.headers['sec-fetch-mode'] || 'unknown',
    secFetchSite: req.headers['sec-fetch-site'] || 'unknown'
  };

  return {
    // Basic device info
    userAgent: userAgent,
    ip: ip,
    referrer: referrer,
    acceptLanguage: acceptLanguage,
    
    // Platform and OS
    platform: platform,
    browser: browser,
    device: device,
    
    // Hardware info
    screenResolution: screenResolution,
    colorDepth: colorDepth,
    hardwareConcurrency: hardwareConcurrency,
    deviceMemory: deviceMemory,
    
    // Network info
    network: network,
    
    // Fingerprinting
    canvasFingerprint: canvasFingerprint,
    audioFingerprint: audioFingerprint,
    installedFonts: installedFonts,
    
    // Location and time
    timezone: timezone,
    geolocation: geolocation,
    
    // Session info
    sessionInfo: sessionInfo,
    
    // Security headers
    securityHeaders: securityHeaders,
    
    // Timestamp
    capturedAt: new Date().toISOString()
  };
};

/**
 * Get simplified device summary for display
 * @param {Object} deviceInfo - Full device information object
 * @returns {Object} Simplified device summary
 */
const getDeviceSummary = (deviceInfo) => {
  return {
    device: `${deviceInfo.device.type} - ${deviceInfo.device.vendor} ${deviceInfo.device.model}`,
    os: `${deviceInfo.platform.name} ${deviceInfo.platform.version}`,
    browser: `${deviceInfo.browser.name} ${deviceInfo.browser.version}`,
    ip: deviceInfo.ip,
    location: deviceInfo.geolocation.latitude !== 'unknown' ? 'Available' : 'Not available'
  };
};

module.exports = {
  getDeviceInfo,
  getDeviceSummary
};
