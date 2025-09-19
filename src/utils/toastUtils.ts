import { toast } from 'sonner';

// Track recent toasts to prevent duplicates
const recentToasts = new Map<string, number>();
const TOAST_COOLDOWN = 3000; // 3 seconds cooldown

/**
 * Show a toast message with duplicate prevention
 * @param type - The type of toast ('success', 'error', 'info', 'warning')
 * @param message - The message to display
 * @param options - Additional toast options
 */
export const showToast = (
  type: 'success' | 'error' | 'info' | 'warning',
  message: string,
  options?: any
) => {
  const now = Date.now();
  const lastShown = recentToasts.get(message);
  
  // If this exact message was shown recently, don't show it again
  if (lastShown && (now - lastShown) < TOAST_COOLDOWN) {
    return;
  }
  
  // Record this toast
  recentToasts.set(message, now);
  
  // Clean up old entries (older than 10 seconds)
  const cutoff = now - 10000;
  for (const [msg, timestamp] of recentToasts.entries()) {
    if (timestamp < cutoff) {
      recentToasts.delete(msg);
    }
  }
  
  // Show the toast
  toast[type](message, options);
};

/**
 * Show error toast with duplicate prevention
 */
export const showErrorToast = (message: string, options?: any) => {
  showToast('error', message, options);
};

/**
 * Show success toast with duplicate prevention
 */
export const showSuccessToast = (message: string, options?: any) => {
  showToast('success', message, options);
};

/**
 * Show info toast with duplicate prevention
 */
export const showInfoToast = (message: string, options?: any) => {
  showToast('info', message, options);
};

/**
 * Show warning toast with duplicate prevention
 */
export const showWarningToast = (message: string, options?: any) => {
  showToast('warning', message, options);
};
