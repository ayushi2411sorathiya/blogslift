import React, { useEffect, useRef } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { faviconUtils } from '@/utils/faviconUtils';

const DynamicFavicon: React.FC = () => {
  const { settings } = useSettings();
  const lastFaviconRef = useRef<string>('');

  useEffect(() => {
    const updateFavicon = async () => {
      const currentFavicon = settings?.site?.favicon || '';
      
      // Only update if favicon has changed
      if (currentFavicon === lastFaviconRef.current) {
        return;
      }
      
      lastFaviconRef.current = currentFavicon;
      
      if (currentFavicon) {
        // Use the settings favicon
        const faviconUrl = faviconUtils.getFaviconUrl(currentFavicon);
        
        // Check if the favicon is valid
        const isValid = await faviconUtils.isValidFavicon(faviconUrl);
        
        if (isValid) {
          // Image is valid, update favicon links
          faviconUtils.addFaviconLinks(faviconUrl);
        } else {
          // Image failed to load, fallback to default
          console.warn('Favicon image failed to load, using fallback');
          faviconUtils.addFaviconLinks('/favicon.ico');
        }
      } else {
        // Fallback to default favicon
        faviconUtils.addFaviconLinks('/favicon.ico');
      }
    };

    // Update favicon when settings change
    updateFavicon();

    // Cleanup function
    return () => {
      faviconUtils.addFaviconLinks('/favicon.ico');
    };
  }, [settings?.site?.favicon]);

  // This component doesn't render anything visible
  return null;
};

export default DynamicFavicon;
