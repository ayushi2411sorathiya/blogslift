import { useState, useEffect } from 'react';

interface DeviceInfo {
  // Screen and display
  screenResolution: string;
  colorDepth: string;
  pixelRatio: string;
  
  // Hardware
  hardwareConcurrency: string;
  deviceMemory: string;
  maxTouchPoints: string;
  
  // Browser and platform
  userAgent: string;
  platform: string;
  language: string;
  languages: string[];
  cookieEnabled: boolean;
  doNotTrack: string;
  
  // Network
  connectionType: string;
  effectiveType: string;
  
  // Time and location
  timezone: string;
  timezoneOffset: string;
  
  // Canvas fingerprinting
  canvasFingerprint: string;
  
  // Audio fingerprinting
  audioFingerprint: string;
  
  // Font detection
  installedFonts: string[];
  
  // Battery info
  batteryLevel: string;
  batteryCharging: string;
  
  // Geolocation
  latitude: string;
  longitude: string;
  locationAccuracy: string;
  
  // Session info
  sessionId: string;
  
  // Architecture
  architecture: string;
}

export const useDeviceInfo = () => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const collectDeviceInfo = async () => {
      try {
        const info: DeviceInfo = {
          // Screen and display
          screenResolution: `${screen.width}x${screen.height}`,
          colorDepth: screen.colorDepth.toString(),
          pixelRatio: window.devicePixelRatio.toString(),
          
          // Hardware
          hardwareConcurrency: navigator.hardwareConcurrency?.toString() || 'unknown',
          deviceMemory: (navigator as any).deviceMemory?.toString() || 'unknown',
          maxTouchPoints: navigator.maxTouchPoints?.toString() || '0',
          
          // Browser and platform
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          languages: navigator.languages || [],
          cookieEnabled: navigator.cookieEnabled,
          doNotTrack: navigator.doNotTrack || 'unknown',
          
          // Network
          connectionType: (navigator as any).connection?.type || 'unknown',
          effectiveType: (navigator as any).connection?.effectiveType || 'unknown',
          
          // Time and location
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          timezoneOffset: new Date().getTimezoneOffset().toString(),
          
          // Canvas fingerprinting
          canvasFingerprint: generateCanvasFingerprint(),
          
          // Audio fingerprinting
          audioFingerprint: generateAudioFingerprint(),
          
          // Font detection
          installedFonts: await detectInstalledFonts(),
          
          // Battery info
          batteryLevel: 'unknown',
          batteryCharging: 'unknown',
          
          // Geolocation
          latitude: 'unknown',
          longitude: 'unknown',
          locationAccuracy: 'unknown',
          
          // Session info
          sessionId: generateSessionId(),
          
          // Architecture
          architecture: (navigator as any).userAgentData?.architecture || 'unknown'
        };

        // Get battery info if available
        if ('getBattery' in navigator) {
          try {
            const battery = await (navigator as any).getBattery();
            info.batteryLevel = Math.round(battery.level * 100).toString();
            info.batteryCharging = battery.charging.toString();
          } catch (error) {
            console.log('Battery info not available');
          }
        }

        // Get geolocation if available
        if ('geolocation' in navigator) {
          try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 60000
              });
            });
            
            info.latitude = position.coords.latitude.toString();
            info.longitude = position.coords.longitude.toString();
            info.locationAccuracy = Math.round(position.coords.accuracy).toString();
          } catch (error) {
            console.log('Geolocation not available or denied');
          }
        }

        setDeviceInfo(info);
        
        // Store device info in localStorage for registration
        localStorage.setItem('deviceInfo', JSON.stringify(info));
      } catch (error) {
        console.error('Error collecting device info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    collectDeviceInfo();
  }, []);

  return { deviceInfo, isLoading };
};

// Generate canvas fingerprint
const generateCanvasFingerprint = (): string => {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'unknown';
    
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Hello, world!', 2, 2);
    
    return canvas.toDataURL();
  } catch (error) {
    return 'unknown';
  }
};

// Generate audio fingerprint
const generateAudioFingerprint = (): string => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const analyser = audioContext.createAnalyser();
    const gainNode = audioContext.createGain();
    const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);
    
    gainNode.gain.value = 0; // No output
    oscillator.type = 'triangle';
    
    oscillator.connect(analyser);
    analyser.connect(scriptProcessor);
    scriptProcessor.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(0);
    
    const audioData = new Float32Array(analyser.frequencyBinCount);
    analyser.getFloatFrequencyData(audioData);
    
    oscillator.stop();
    audioContext.close();
    
    return audioData.slice(0, 10).join(',');
  } catch (error) {
    return 'unknown';
  }
};

// Detect installed fonts
const detectInstalledFonts = async (): Promise<string[]> => {
  const baseFonts = ['monospace', 'sans-serif', 'serif'];
  const fontList = [
    'Arial', 'Verdana', 'Helvetica', 'Times New Roman', 'Courier New',
    'Georgia', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS',
    'Trebuchet MS', 'Arial Black', 'Impact', 'Lucida Console',
    'Tahoma', 'Geneva', 'Lucida Sans Unicode', 'Franklin Gothic Medium',
    'Arial Narrow', 'Brush Script MT', 'Lucida Handwriting'
  ];
  
  const detectedFonts: string[] = [];
  
  for (const font of fontList) {
    if (await isFontAvailable(font)) {
      detectedFonts.push(font);
    }
  }
  
  return detectedFonts;
};

// Check if a font is available
const isFontAvailable = (font: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const testString = 'mmmmmmmmmmlli';
    const testSize = '72px';
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) {
      resolve(false);
      return;
    }
    
    const baseFont = context.font;
    context.font = `${testSize} ${font}`;
    const baseWidth = context.measureText(testString).width;
    
    context.font = `${testSize} ${font}, monospace`;
    const newWidth = context.measureText(testString).width;
    
    context.font = baseFont;
    resolve(baseWidth !== newWidth);
  });
};

// Generate unique session ID
const generateSessionId = (): string => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};
