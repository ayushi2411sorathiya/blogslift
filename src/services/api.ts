import axios from 'axios';
import { toast } from 'sonner';

// Create axios instance
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Don't show toast for canceled requests
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }
    
    // Only show toast for network errors or unexpected server errors
    // Let components handle their own error messages for business logic errors
    if (!error.response || error.response.status >= 500) {
      const message = error.response?.data?.message || 'Network error occurred';
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  register: async (name: string, email: string, password: string, referralCode?: string, phoneNumber?: string) => {
    // Get device info from localStorage if available
    const deviceInfo = localStorage.getItem('deviceInfo');
    const parsedDeviceInfo = deviceInfo ? JSON.parse(deviceInfo) : {};
    
    const response = await api.post('/auth/register', { 
      name, 
      email, 
      password, 
      referralCode, 
      phoneNumber,
      ...parsedDeviceInfo,
      registrationSource: 'web'
    });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('blogUser', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  login: async (email: string, password: string, captchaToken?: string) => {
    const response = await api.post('/auth/login', { email, password, captchaToken });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('blogUser', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  loginWithGoogle: async (googleToken: string) => {
    const response = await api.post('/auth/google', { token: googleToken });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('blogUser', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('blogUser');
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },

  getReferralInfo: async () => {
    const response = await api.get('/auth/referral-info');
    return response.data.data;
  },

  updateProfile: async (userData: any) => {
    // Check if profileImage is a File (new upload) or string (existing image)
    if (userData.profileImage instanceof File) {
      const formData = new FormData();
      
      // Add text fields
      if (userData.name) formData.append('name', userData.name);
      // email is immutable here
      if (userData.phoneNumber) formData.append('phoneNumber', userData.phoneNumber);
      if (userData.country) formData.append('country', userData.country);
      if (userData.city) formData.append('city', userData.city);
      if (userData.address) formData.append('address', userData.address);
      if (userData.postalCode) formData.append('postalCode', userData.postalCode);
      if (typeof userData.bio === 'string') formData.append('bio', userData.bio);
      formData.append('profileImage', userData.profileImage);
      
      const response = await api.put('/user-profile/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } else {
      // Regular JSON update
      const allowed: any = {};
      if (userData.name) allowed.name = userData.name;
      if (userData.phoneNumber) allowed.phoneNumber = userData.phoneNumber;
      if (userData.country) allowed.country = userData.country;
      if (userData.city) allowed.city = userData.city;
      if (userData.address) allowed.address = userData.address;
      if (userData.postalCode) allowed.postalCode = userData.postalCode;
      if (typeof userData.bio === 'string') allowed.bio = userData.bio;
      const response = await api.put('/auth/updatedetails', allowed);
      return response.data.data;
    }
  },

  forgotPassword: async (email: string) => {
    const response = await api.post('/auth/forgotpassword', { email });
    return response.data;
  },

  resetPassword: async (token: string, password: string) => {
    const response = await api.put(`/auth/resetpassword/${token}`, { password });
    return response.data;
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/updatepassword', { currentPassword, newPassword });
    // On success, backend returns new token and data
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('blogUser', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  logoutAll: async () => {
    const response = await api.post('/auth/logout-all');
    return response.data;
  }
};

// Blog Service
export const blogService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/blogs', { params });
      return {
        data: response.data.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id
        })),
        pagination: response.data.pagination,
        count: response.data.count
      };
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  getFeatured: async () => {
    try {
      const response = await api.get('/blogs', { params: { featured: true } });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching featured blogs:', error);
      throw error;
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get(`/blogs/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching blog details:', error);
      throw error;
    }
  },

  create: async (blogData: any) => {
    try {
      const response = await api.post('/blogs', blogData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating blog:', error);
      throw error;
    }
  },

  update: async (id: string, blogData: any) => {
    try {
      const response = await api.put(`/blogs/${id}`, blogData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating blog:', error);
      throw error;
    }
  },

  delete: async (id: string) => {
    try {
      const response = await api.delete(`/blogs/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting blog:', error);
      throw error;
    }
  },

  archive: async (id: string) => {
    try {
      const response = await api.put(`/blogs/${id}/archive`);
      return response.data.data;
    } catch (error) {
      console.error('Error archiving blog:', error);
      throw error;
    }
  },

  unarchive: async (id: string) => {
    try {
      const response = await api.put(`/blogs/${id}/unarchive`);
      return response.data.data;
    } catch (error) {
      console.error('Error unarchiving blog:', error);
      throw error;
    }
  },

  getUserBlogs: async (status?: string) => {
    try {
      const params = status ? { status } : {};
      const response = await api.get('/blogs/user/blogs', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching user blogs:', error);
      throw error;
    }
  },

  getUserLikedBlogs: async () => {
    try {
      const response = await api.get('/blogs/user/liked');
      return response.data;
    } catch (error) {
      console.error('Error fetching user liked blogs:', error);
      throw error;
    }
  },

  toggleFeatured: async (id: string, featured: boolean) => {
    try {
      const response = await api.put(`/blogs/${id}`, { featured });
      return response.data.data;
    } catch (error) {
      console.error('Error updating featured status:', error);
      throw error;
    }
  },

  like: async (id: string) => {
    try {
      const response = await api.put(`/blogs/${id}/like`);
      return response.data.data;
    } catch (error) {
      console.error('Error liking blog:', error);
      throw error;
    }
  },

  getComments: async (id: string) => {
    try {
      const response = await api.get(`/blogs/${id}/comments`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  addComment: async (blogId: string, content: string) => {
    try {
      const response = await api.post(`/blogs/${blogId}/comments`, { content });
      return response.data.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }
};

// Category Service
export const categoryService = {
  getAll: async () => {
    try {
      const response = await api.get('/categories');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get(`/categories/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching category:', error);
      throw error;
    }
  },

  create: async (categoryData: any) => {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },

  update: async (id: string, categoryData: any) => {
    try {
      const response = await api.put(`/categories/${id}`, categoryData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  delete: async (id: string) => {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }
};

// Ebook Service
export const ebookService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/ebooks', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching ebooks:', error);
      throw error;
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get(`/ebooks/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching ebook details:', error);
      throw error;
    }
  },

  create: async (ebookData: any) => {
    try {
      const response = await api.post('/ebooks', ebookData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating ebook:', error);
      throw error;
    }
  },

  update: async (id: string, ebookData: any) => {
    try {
      const response = await api.put(`/ebooks/${id}`, ebookData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating ebook:', error);
      throw error;
    }
  },

  delete: async (id: string) => {
    try {
      const response = await api.delete(`/ebooks/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting ebook:', error);
      throw error;
    }
  },

  approve: async (id: string) => {
    try {
      const response = await api.put(`/ebooks/${id}/status`, { status: 'approved' });
      return response.data.data;
    } catch (error) {
      console.error('Error approving ebook:', error);
      throw error;
    }
  },

  reject: async (id: string) => {
    try {
      const response = await api.put(`/ebooks/${id}/status`, { status: 'rejected' });
      return response.data.data;
    } catch (error) {
      console.error('Error rejecting ebook:', error);
      throw error;
    }
  },

  submitBuyRequest: async (id: string, message: string) => {
    try {
      const response = await api.post(`/ebooks/${id}/buy-request`, { message });
      return response.data.data;
    } catch (error) {
      console.error('Error submitting buy request:', error);
      throw error;
    }
  },

  getBuyRequests: async (id: string) => {
    try {
      const response = await api.get(`/ebooks/${id}/buy-requests`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching buy requests:', error);
      throw error;
    }
  },

  approveBuyRequest: async (requestId: string) => {
    try {
      const response = await api.put(`/ebooks/buy-requests/${requestId}/approve`);
      return response.data.data;
    } catch (error) {
      console.error('Error approving buy request:', error);
      throw error;
    }
  },

  rejectBuyRequest: async (requestId: string) => {
    try {
      const response = await api.put(`/ebooks/buy-requests/${requestId}/reject`);
      return response.data.data;
    } catch (error) {
      console.error('Error rejecting buy request:', error);
      throw error;
    }
  },

  getMyPurchases: async () => {
    try {
      console.log('Fetching my purchases...');
      const response = await api.get('/ebooks/my-purchases');
      console.log('My purchases response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching my purchases:', error);
      toast.error('Failed to fetch my purchases');
      return [];
    }
  },

  getPurchaseStatus: async (id: string) => {
    try {
      console.log('Fetching purchase status for:', id);
      const response = await api.get(`/ebooks/${id}/purchase-status`);
      console.log('Purchase status response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching purchase status:', error);
      toast.error('Failed to fetch purchase status');
      return {};
    }
  },

  // View PDF in view-only mode (non-downloadable)
  viewPDF: async (id: string) => {
    try {
      const response = await api.get(`/ebooks/${id}/view`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error viewing PDF:', error);
      throw error;
    }
  }
};

// FAQ
export const faqService = {
  list: async () => {
    const response = await api.get('/faqs');
    return response.data.data;
  },
  create: async (payload: { question: string; answer?: string; status?: string }) => {
    const response = await api.post('/faqs', payload);
    return response.data.data;
  },
  update: async (id: string, payload: any) => {
    const response = await api.put(`/faqs/${id}`, payload);
    return response.data.data;
  },
  remove: async (id: string) => {
    const response = await api.delete(`/faqs/${id}`);
    return response.data.data;
  }
};

// Contact
export const contactService = {
  submit: async (payload: { name: string; email: string; subject: string; message: string }) => {
    const response = await api.post('/contact', payload);
    return response.data.data;
  },
  list: async () => {
    const response = await api.get('/contact');
    return response.data.data;
  },
  answer: async (id: string, answer: string) => {
    const response = await api.put(`/contact/${id}/answer`, { answer });
    return response.data.data;
  }
};

// Ad Service
export const adService = {
  getAll: async (params = {}) => {
    const response = await api.get('/ads', { params });
    return response.data.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/ads/${id}`);
    return response.data.data;
  },
  
  create: async (adData: any) => {
    const response = await api.post('/ads', adData);
    return response.data.data;
  },
  
  update: async (id: string, adData: any) => {
    const response = await api.put(`/ads/${id}`, adData);
    return response.data.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/ads/${id}`);
    return response.data.success;
  }
};

// Coin Service
export const coinService = {
  getMyTransactions: async () => {
    const response = await api.get('/coins/my-transactions');
    return response.data.data;
  },

  requestWithdrawal: async (amount: number) => {
    const response = await api.post('/coins/withdraw', { amount });
    return response.data.data;
  },

  logBlogShare: async (blogId: string, blogTitle: string) => {
    const response = await api.post('/coins/blog-share', { blogId, blogTitle });
    return response.data.data;
  },
  
  getAllTransactions: async (queryParams?: string) => {
    const url = queryParams ? `/coins/transactions?${queryParams}` : '/coins/transactions';
    const response = await api.get(url);
    return response.data;
  },
  
  processTransaction: async (transactionId: string, status: string) => {
    const response = await api.put(`/coins/transactions/${transactionId}`, { status });
    return response.data.data;
  },
  
  updateSettings: async (settings: any) => {
    const response = await api.put('/coins/settings', settings);
    return response.data.data;
  },

  // Coin packages (public list; admin CRUD)
  listPackages: async () => {
    const response = await api.get('/coins/packages');
    return response.data.data;
  },
  createPackage: async (payload: { name: string; coins: number; priceUSD: number; status?: 'active'|'inactive' }) => {
    const response = await api.post('/coins/packages', payload);
    return response.data.data;
  },
  updatePackage: async (id: string, payload: Partial<{ name: string; coins: number; priceUSD: number; status: 'active'|'inactive' }>) => {
    const response = await api.put(`/coins/packages/${id}`, payload);
    return response.data.data;
  },
  deletePackage: async (id: string) => {
    const response = await api.delete(`/coins/packages/${id}`);
    return response.data.success;
  },

  // Purchase requests
  createPurchaseRequest: async (packageId: string) => {
    const response = await api.post('/coins/purchase-requests', { packageId });
    return response.data.data;
  },
  listPurchaseRequests: async () => {
    const response = await api.get('/coins/purchase-requests');
    return response.data.data;
  },
  processPurchaseRequest: async (id: string, status: 'approved'|'rejected', notes?: string) => {
    const response = await api.put(`/coins/purchase-requests/${id}`, { status, notes });
    return response.data.data;
  }
};

// User Service (Admin)
export const userService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/users', { params });
      return {
        users: response.data.data.map((user: any) => ({
          ...user,
          id: user._id || user.id
        })),
        pagination: response.data.pagination,
        count: response.data.count
      };
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },
  
  getById: async (id: string) => {
    try {
      const response = await api.get(`/users/${id}`);
      const user = response.data.data;
      return {
        ...user,
        id: user._id || user.id
      };
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  },
  
  getUserBlogs: async (id?: string) => {
    try {
      const endpoint = id ? `/users/${id}/blogs` : '/user-profile/blogs';
      const response = await api.get(endpoint);
      return response.data.data.map((blog: any) => ({
        ...blog,
        id: blog._id || blog.id
      }));
    } catch (error) {
      console.error('Error fetching user blogs:', error);
      throw error;
    }
  },
  
  getUserEbooks: async (id?: string) => {
    try {
      const endpoint = id ? `/users/${id}/ebooks` : '/user-profile/ebooks';
      const response = await api.get(endpoint);
      return response.data.data.map((ebook: any) => ({
        ...ebook,
        id: ebook._id || ebook.id
      }));
    } catch (error) {
      console.error('Error fetching user ebooks:', error);
      throw error;
    }
  },
  
  getUserTransactions: async (id: string) => {
    try {
      const response = await api.get(`/users/${id}/transactions`);
      return response.data.data.map((transaction: any) => ({
        ...transaction,
        id: transaction._id || transaction.id
      }));
    } catch (error) {
      console.error('Error fetching user transactions:', error);
      throw error;
    }
  },
  
  updateUser: async (id: string, userData: any) => {
    try {
      const endpoint = id ? `/users/${id}` : '/user-profile/profile';
      const response = await api.put(endpoint, userData);
      const user = response.data.data;
      return {
        ...user,
        id: user._id || user.id
      };
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },
  
  updateProfile: async (profileData: any) => {
    try {
      const formData = new FormData();
      
      // Add text fields
      if (profileData.name) formData.append('name', profileData.name);
      if (profileData.email) formData.append('email', profileData.email);
      if (profileData.phoneNumber) formData.append('phoneNumber', profileData.phoneNumber);
      if (profileData.country) formData.append('country', profileData.country);
      if (profileData.city) formData.append('city', profileData.city);
      if (profileData.address) formData.append('address', profileData.address);
      if (profileData.postalCode) formData.append('postalCode', profileData.postalCode);
      
      // Add profile image if it's a file
      if (profileData.profileImage instanceof File) {
        formData.append('profileImage', profileData.profileImage);
      }
      
      const response = await api.put('/user-profile/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const user = response.data.data;
      return {
        ...user,
        id: user._id || user.id
      };
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },
  
  deleteUser: async (id: string) => {
    try {
      const response = await api.delete(`/users/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  },

  deleteOwnAccount: async () => {
    try {
      const response = await api.delete('/user-profile/account');
      return response.data.success;
    } catch (error) {
      console.error('Error deleting own account:', error);
      throw error;
    }
  },
  deleteOwnAccountWithReason: async (reason: string) => {
    try {
      const response = await api.delete('/user-profile/account', { data: { reason } });
      return response.data.success;
    } catch (error) {
      console.error('Error deleting own account with reason:', error);
      throw error;
    }
  },
  
  toggleActiveStatus: async (id: string, active: boolean) => {
    try {
      const response = await api.put(`/users/${id}`, { active });
      return response.data.data;
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  },

  toggleUserStatus: async (id: string, status: 'active' | 'inactive' | 'deleted') => {
    try {
      const response = await api.put(`/users/${id}/status`, { status });
      return response.data.data;
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  },

  sendNotificationToUser: async (id: string, message: string, type: string = 'admin') => {
    try {
      const response = await api.post(`/users/${id}/notify`, { message, type });
      return response.data.data;
    } catch (error) {
      console.error('Error sending notification to user:', error);
      throw error;
    }
  },
  
  grantCoins: async (id: string, amount: number, reason: string) => {
    try {
      const response = await api.post(`/users/${id}/grant-coins`, { amount, reason });
      return response.data.data;
    } catch (error) {
      console.error('Error granting coins:', error);
      throw error;
    }
  },
  
  getUserDetails: async (id: string) => {
    try {
      const response = await api.get(`/users/${id}/details`);
      const userDetails = response.data.data;
      return {
        ...userDetails,
        id: userDetails._id || userDetails.id
      };
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  }
};

// Comment Service
export const commentService = {
  // Get all comments (admin) with pagination support
  getAllComments: async (queryParams?: string) => {
    try {
      const url = queryParams ? `/comments?${queryParams}` : '/comments';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching all comments:', error);
      throw error;
    }
  },

  // Get single comment
  getComment: async (id: string) => {
    try {
      const response = await api.get(`/comments/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching comment:', error);
      throw error;
    }
  },

  // Get comments for a specific blog
  getComments: async (id: string) => {
    try {
      const response = await api.get(`/blogs/${id}/comments`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Add comment to a blog
  addComment: async (blogId: string, content: string) => {
    try {
      const response = await api.post(`/blogs/${blogId}/comments`, { content });
      return response.data.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Update comment
  updateComment: async (id: string, commentData: any) => {
    try {
      const response = await api.put(`/comments/${id}`, commentData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  },

  // Delete comment
  deleteComment: async (id: string) => {
    try {
      const response = await api.delete(`/comments/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  },

  // Report comment
  reportComment: async (id: string, reason: string) => {
    try {
      const response = await api.post(`/comments/${id}/report`, { reason });
      return response.data.data;
    } catch (error) {
      console.error('Error reporting comment:', error);
      throw error;
    }
  },

  // Get user's comments
  getUserComments: async () => {
    try {
      const response = await api.get('/comments/user');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user comments:', error);
      throw error;
    }
  }
};

export const settingsService = {
  getSettings: async () => {
    try {
      console.log('settingsService: Making API call to /settings');
      const response = await api.get('/settings');
      console.log('settingsService: Response received:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('settingsService: Error fetching settings:', error);
      throw error;
    }
  },
  updateSettings: async (formData: FormData) => {
    try {
      const response = await api.put('/settings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error) {
      console.error('settingsService: Error updating settings:', error);
      throw error;
    }
  },
};

// Quiz Service
export const quizService = {
  // Get all quizzes (admin)
  getAllQuizzes: async (params?: any) => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.keys(params).forEach(key => {
          if (params[key] !== undefined && params[key] !== null) {
            queryParams.append(key, params[key]);
          }
        });
      }
      
      const response = await api.get(`/quizzes?${queryParams}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      throw error;
    }
  },

  // Get active quizzes for users
  getActiveQuizzes: async (params?: any) => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.keys(params).forEach(key => {
          if (params[key] !== undefined && params[key] !== null) {
            queryParams.append(key, params[key]);
          }
        });
      }
      
      const response = await api.get(`/quizzes/active?${queryParams}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching active quizzes:', error);
      throw error;
    }
  },

  // Get featured quizzes
  getFeaturedQuizzes: async () => {
    try {
      const response = await api.get('/quizzes/featured');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching featured quizzes:', error);
      throw error;
    }
  },

  // Get single quiz
  getQuiz: async (id: string) => {
    try {
      const response = await api.get(`/quizzes/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching quiz:', error);
      throw error;
    }
  },

  // Create quiz
  createQuiz: async (quizData: any) => {
    try {
      const response = await api.post('/quizzes', quizData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating quiz:', error);
      throw error;
    }
  },

  // Update quiz
  updateQuiz: async (id: string, quizData: any) => {
    try {
      const response = await api.put(`/quizzes/${id}`, quizData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating quiz:', error);
      throw error;
    }
  },

  // Delete quiz
  deleteQuiz: async (id: string) => {
    try {
      const response = await api.delete(`/quizzes/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  },

  // Submit quiz answer
  submitQuizAnswer: async (id: string, answer: string, timeTaken?: number) => {
    try {
      const response = await api.post(`/quizzes/${id}/submit`, { 
        answer, 
        timeTaken: timeTaken || 0 
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting quiz answer:', error);
      throw error;
    }
  },

  // Get user's quiz submissions
  getUserSubmissions: async () => {
    try {
      const response = await api.get('/quizzes/user/submissions');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user submissions:', error);
      throw error;
    }
  },

  // Get quiz statistics
  getQuizStats: async () => {
    try {
      const response = await api.get('/quizzes/stats/overview');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching quiz stats:', error);
      throw error;
    }
  },

  // Toggle quiz status
  toggleQuizStatus: async (id: string) => {
    try {
      const response = await api.put(`/quizzes/${id}/toggle`);
      return response.data.data;
    } catch (error) {
      console.error('Error toggling quiz status:', error);
      throw error;
    }
  },

  // Toggle featured status
  toggleFeaturedStatus: async (id: string) => {
    try {
      const response = await api.put(`/quizzes/${id}/feature`);
      return response.data.data;
    } catch (error) {
      console.error('Error toggling featured status:', error);
      throw error;
    }
  },

  // Get quiz submissions for admin review
  getQuizSubmissions: async (id: string) => {
    try {
      const response = await api.get(`/quizzes/${id}/submissions`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching quiz submissions:', error);
      throw error;
    }
  },

  // Select winners for a quiz
  selectWinners: async (id: string, winners: any[]) => {
    try {
      const response = await api.post(`/quizzes/${id}/winners`, { winners });
      return response.data;
    } catch (error) {
      console.error('Error selecting winners:', error);
      throw error;
    }
  },

  // Get winners for a quiz (public)
  getWinners: async (id: string) => {
    try {
      const response = await api.get(`/quizzes/${id}/winners`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching winners:', error);
      throw error;
    }
  },

  // Get quizzes with pending winner selection
  getQuizzesWithPendingWinners: async (params?: any) => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.keys(params).forEach(key => {
          if (params[key] !== undefined && params[key] !== null) {
            queryParams.append(key, params[key]);
          }
        });
      }
      
      const response = await api.get(`/quizzes/pending-winners?${queryParams}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pending winners:', error);
      throw error;
    }
  },

  // Update quiz statistics
  updateQuizStats: async (id: string) => {
    try {
      const response = await api.put(`/quizzes/${id}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error updating quiz stats:', error);
      throw error;
    }
  }
};

// Notification Service
export const notificationService = {
  // Get all notifications (admin) with pagination support
  getAllNotifications: async (queryParams?: string) => {
    try {
      const url = queryParams ? `/notifications?${queryParams}` : '/notifications';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  // Get user notifications
  getUserNotifications: async () => {
    try {
      const response = await api.get('/notifications/user');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      throw error;
    }
  },

  // Get user notifications with pagination
  getUserNotificationsPaginated: async (params?: { page?: number; limit?: number }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', String(params.page));
      if (params?.limit) queryParams.append('limit', String(params.limit));
      const url = queryParams.toString() ? `/notifications/user?${queryParams}` : '/notifications/user';
      const response = await api.get(url);
      // Return full envelope so caller can read pagination and total
      return response.data as { success: boolean; count: number; total?: number; pagination?: any; data: any[] };
    } catch (error) {
      console.error('Error fetching paginated user notifications:', error);
      throw error;
    }
  },

  // Create notification
  createNotification: async (notificationData: any) => {
    try {
      const response = await api.post('/notifications', notificationData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  // Update notification
  updateNotification: async (id: string, notificationData: any) => {
    try {
      const response = await api.put(`/notifications/${id}`, notificationData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (id: string) => {
    try {
      const response = await api.delete(`/notifications/${id}`);
      return response.data.success;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (id: string) => {
    try {
      const response = await api.put(`/notifications/${id}/read`);
      return response.data.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    try {
      const response = await api.put('/notifications/read-all');
      return response.data.success;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },

  // Get notification statistics
  getNotificationStats: async () => {
    try {
      const response = await api.get('/notifications/stats');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  },

  // Get notifications by type
  getNotificationsByType: async (type: string) => {
    try {
      const response = await api.get(`/notifications/type/${type}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching notifications by type:', error);
      throw error;
    }
  },

  // Get unread notification count
  getUnreadCount: async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  }
};

// Search Service
export const searchService = {
  searchUsers: async (query: string, page = 1, limit = 10) => {
    try {
      const response = await api.get('/search/users', {
        params: { q: query, page, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  },

  getUserPublicProfile: async (userId: string) => {
    try {
      console.log('API: Fetching user profile for ID:', userId);
      const response = await api.get(`/search/user/${userId}/profile`);
      console.log('API: Profile response:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('API: Error fetching user profile:', error);
      console.error('API: Error response:', error.response?.data);
      throw error;
    }
  },

  getUserPublicBlogs: async (userId: string, page = 1, limit = 10) => {
    try {
      const response = await api.get(`/search/user/${userId}/blogs`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user blogs:', error);
      throw error;
    }
  },

  getUserPublicEbooks: async (userId: string, page = 1, limit = 10) => {
    try {
      const response = await api.get(`/search/user/${userId}/ebooks`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user ebooks:', error);
      throw error;
    }
  }
};

// Admin Service
export const adminService = {
  getOverview: async () => {
    const response = await api.get('/admin/overview');
    return response.data.data;
  }
};

export default api;
