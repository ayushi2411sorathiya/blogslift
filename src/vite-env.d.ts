
/// <reference types="vite/client" />

interface CategoryDocument {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
}

interface BlogDocument {
  id: string;
  title: string;
  description: string;
  content: string;
  authorId: string;
  authorName: string;
  authorImage: string;
  categoryId: string;
  coverImage: string;
  featured: boolean;
  likes: number;
  views: number;
  comments: Comment[];
  createdAt: Date;
  updatedAt: Date;
}

interface Ebook {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  fileUrl: string;
  fileType: string;
  originalFileName: string;
  fileSize: number;
  price: number;
  categoryId: string;
  authorId: string;
  authorName: string;
  authorImage?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}
