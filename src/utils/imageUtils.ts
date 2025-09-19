// Get base URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const imageUtils = {
  // Get full image URL from filename
  getImageUrl: (filename: string, type: 'uploads' | 'settingUploads' | 'uploadsPDF' = 'uploads'): string => {
    if (!filename) return '';
    
    // If it's already a full URL, return as is
    if (filename.startsWith('http://') || filename.startsWith('https://')) {
      return filename;
    }
    
    // If it's a relative path, construct full URL
    return `${API_BASE_URL}/${type}/${filename}`;
  },

  // Get settings image URL (for logos, favicon, etc.)
  getSettingsImageUrl: (filename: string): string => {
    return imageUtils.getImageUrl(filename, 'settingUploads');
  },

  // Get filename from full URL
  getFilenameFromUrl: (url: string): string => {
    if (!url) return '';
    
    // If it's a local upload URL, extract filename
    if (url.includes('/uploads/')) {
      return url.split('/uploads/')[1];
    }
    if (url.includes('/settingUploads/')) {
      return url.split('/settingUploads/')[1];
    }
    if (url.includes('/uploadsPDF/')) {
      return url.split('/uploadsPDF/')[1];
    }
    
    // If it's an external URL, return as is
    return url;
  },

  // Check if image is a local upload
  isLocalImage: (url: string): boolean => {
    return url.includes('/uploads/') || url.includes('/settingUploads/') || url.includes('/uploadsPDF/');
  },

  // Get placeholder image URL
  getPlaceholderUrl: (width: number = 400, height: number = 300, text: string = 'Image Not Found'): string => {
    return `https://placehold.co/${width}x${height}?text=${encodeURIComponent(text)}`;
  }
}; 