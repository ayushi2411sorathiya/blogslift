import axios from 'axios';
import { toast } from 'sonner';

const API_URL = 'http://localhost:5000/api';

// Create axios instance for uploads
const uploadApi = axios.create({
  baseURL: API_URL,
});

// Add request interceptor for authentication
uploadApi.interceptors.request.use(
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
uploadApi.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || 'Upload failed';
    toast.error(message);
    return Promise.reject(error);
  }
);

export interface UploadResponse {
  filename: string;
  originalname: string;
  size: number;
  mimetype: string;
  fileType?: string;
  url: string;
}

export const uploadService = {
  // Upload single image
  uploadSingle: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await uploadApi.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },

  // Upload multiple images
  uploadMultiple: async (files: File[]): Promise<UploadResponse[]> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    const response = await uploadApi.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },

  // Upload any supported document type (PDF, DOCX, PPT, PPTX, TXT)
  uploadDocument: async (file: File): Promise<UploadResponse> => {
    console.log('uploadService.uploadDocument called with file:', file.name, file.size, file.type);
    const formData = new FormData();
    formData.append('document', file);
    console.log('FormData created with document field');

    try {
      console.log('Making API call to /upload/document...');
      const response = await uploadApi.post('/upload/document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('Upload API response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Upload API error:', error);
      throw error;
    }
  },

  // Upload PDF (backward compatibility)
  uploadPDF: async (file: File): Promise<UploadResponse> => {
    console.log('uploadService.uploadPDF called with file:', file.name, file.size);
    const formData = new FormData();
    formData.append('pdf', file);
    console.log('FormData created with pdf field');

    try {
      console.log('Making API call to /upload/pdf...');
      const response = await uploadApi.post('/upload/pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('Upload API response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Upload API error:', error);
      throw error;
    }
  },

  // Upload profile image
  uploadProfileImage: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('profileImage', file);

    const response = await uploadApi.post('/upload/profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },
}; 