// Favicon utility functions
export const faviconUtils = {
  // Get the appropriate favicon URL based on settings
  getFaviconUrl: (faviconFilename: string | null | undefined): string => {
    if (!faviconFilename) {
      return '/favicon.ico';
    }
    
    // If it's already a full URL, return as is
    if (faviconFilename.startsWith('http://') || faviconFilename.startsWith('https://')) {
      return faviconFilename;
    }
    
    // Construct the full URL for uploaded favicon
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    return `${API_BASE_URL}/settingUploads/${faviconFilename}`;
  },

  // Check if favicon is valid
  isValidFavicon: (url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  },

  // Get favicon type based on filename
  getFaviconType: (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'ico':
        return 'image/x-icon';
      case 'png':
        return 'image/png';
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'svg':
        return 'image/svg+xml';
      default:
        return 'image/x-icon';
    }
  },

  // Create favicon link element
  createFaviconLink: (href: string, rel: string = 'icon', type?: string, sizes?: string): HTMLLinkElement => {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    if (type) link.type = type;
    if (sizes) link.sizes = sizes;
    return link;
  },

  // Remove existing favicon links
  removeExistingFavicons: (): void => {
    const existingLinks = document.querySelectorAll('link[rel*="icon"]');
    existingLinks.forEach(link => link.remove());
  },

  // Add favicon links to document head
  addFaviconLinks: (faviconUrl: string): void => {
    faviconUtils.removeExistingFavicons();
    
    const links = [
      faviconUtils.createFaviconLink(faviconUrl, 'icon', 'image/x-icon'),
      faviconUtils.createFaviconLink(faviconUrl, 'apple-touch-icon', undefined, '180x180'),
      faviconUtils.createFaviconLink(faviconUrl, 'icon', 'image/png', '32x32'),
      faviconUtils.createFaviconLink(faviconUrl, 'icon', 'image/png', '16x16'),
    ];
    
    links.forEach(link => document.head.appendChild(link));
  }
};
