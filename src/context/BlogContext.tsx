import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  blogService, 
  categoryService, 
  ebookService, 
  adService,
  coinService,
  userService
} from '@/services/api';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

// Define types for the entities
export interface Ad {
  _id?: string;
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string; // Changed from linkUrl to match backend
  position: 'sidebar' | 'in-content' | 'homepage' | 'blog-detail';
  active: boolean;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
}

export interface Blog {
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
  likedBy?: string[];
  views: number;
  comments: Comment[];
  commentCount?: number; // <-- Add this line
  createdAt: Date;
  updatedAt: Date;
  status: 'published' | 'archived'; // Added status field
}

export interface Category {
  _id: string; // MongoDB uses _id 
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  createdAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userImage: string;
  createdAt: Date;
}

// Update Ebook interface to match the one in vite-env.d.ts
export interface Ebook {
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

export interface BuyRequest {
  id: string;
  ebookId: string;
  userId: string;
  userName: string;
  userEmail: string;
  message: string;
  contacted: boolean;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: string;
  amount: number;
  status: string;
  description: string;
  createdAt: Date;
}

interface BlogContextType {
  blogs: Blog[];
  featuredBlogs: Blog[];
  filteredBlogs: Blog[];
  categories: Category[];
  ebooks: Ebook[];
  ads: Ad[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  activeCategory: string | null;
  currentCategoryId: string | null;
  setActiveCategory: (categoryId: string | null) => void;
  filterBlogsByCategory: (categoryId: string | null) => Promise<void>;
  loadMoreBlogs: () => Promise<void>;
  addBlog: (blog: any) => void;
  updateBlog: (id: string, blog: any) => void;
  deleteBlog: (id: string) => void;
  archiveBlog: (id: string) => void;
  unarchiveBlog: (id: string) => void;
  getUserBlogs: (status?: string) => Promise<Blog[]>;
  getBlogById: (id: string) => any;
  getBlogsByCategory: (categoryId: string) => Blog[];
  getCategoriesWithCounts: () => any[];
  getCategoriesWithEbookCounts: () => any[];
  getUserLikedBlogs: () => Promise<Blog[]>;
  likeBlog: (blogId: string, userId: string) => void;
  addComment: (blogId: string, comment: any) => void;
  addEbook: (ebook: any) => void;
  approveEbook: (ebookId: string) => void;
  submitBuyRequest: (ebookId: string, message: string) => Promise<void>;
  getEbookBuyRequests: (ebookId: string) => Promise<BuyRequest[]>;
  approveBuyRequest: (requestId: string) => Promise<void>;
  rejectBuyRequest: (requestId: string) => Promise<void>;
  getMyPurchases: () => Promise<any[]>;
  getPurchaseStatus: (ebookId: string) => Promise<any>;
  fetchAllCategories: () => Promise<void>;
  addCategory: (category: any) => Promise<void>;
  updateCategory: (id: string, category: any) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  fetchAllAds: () => Promise<void>;
  addAd: (ad: any) => Promise<void>;
  updateAd: (id: string, ad: any) => Promise<void>;
  deleteAd: (id: string) => Promise<void>;
  getAdsByPosition: (position: string) => Ad[];
  fetchTransactions: (queryParams?: string) => Promise<{ data: Transaction[], pagination: any, count: number }>;
  processTransaction: (id: string, status: string) => Promise<void>;
  updateCoinSettings: (settings: any) => Promise<void>;
  refreshData: () => Promise<boolean>;
  fetchPaginatedBlogs: (params?: any) => Promise<{ blogs: Blog[], pagination: any, count: number }>;
}

const BlogContext = createContext<BlogContextType | null>(null);

export const useBlog = () => {
  const context = useContext(BlogContext);
  if (!context) {
    throw new Error('useBlog must be used within a BlogProvider');
  }
  return context;
};

export const BlogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [currentCategoryId, setCurrentCategoryId] = useState<string | null>(null);

  // Filtered blogs based on active category
  const filteredBlogs = activeCategory
    ? blogs.filter(blog => blog.categoryId === activeCategory && blog.status !== 'archived')
    : blogs.filter(blog => blog.status !== 'archived');

  // Featured blogs
  const featuredBlogs = blogs.filter(blog => blog.featured && blog.status !== 'archived');

  // Initial data fetching
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        await refreshData();
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Helper function to safely map MongoDB _id to id
  const mapAdFromAPI = (ad: any): Ad | null => {
    if (!ad || typeof ad !== 'object') {
      console.error('Invalid ad data received:', ad);
      return null;
    }

    try {
      return {
        ...ad,
        id: ad._id || ad.id,
        targetUrl: ad.targetUrl,
        startDate: new Date(ad.startDate),
        endDate: new Date(ad.endDate),
        createdAt: new Date(ad.createdAt || Date.now())
      };
    } catch (error) {
      console.error('Error mapping ad:', error, ad);
      return null;
    }
  };

  // Refresh all data
  const refreshData = async (): Promise<boolean> => {
    try {
      setCurrentPage(1);
      setHasMore(true);
      
      // Fetch categories
      const categoriesData = await categoryService.getAll();
      
      // Map the categories and ensure id is available (MongoDB uses _id)
      const mappedCategories = categoriesData.map((category: any) => ({
        ...category,
        id: category._id || category.id // Use _id if available, otherwise use existing id
      }));
      
      setCategories(mappedCategories);

      // Fetch blogs with pagination
      const blogsResponse = await blogService.getAll({ page: 1, limit: 20 });
      console.log('Blogs response:', blogsResponse);
      if (blogsResponse && blogsResponse.data) {
        // Ensure each blog has an id property that matches _id and initialize comments array if needed
        const mappedBlogs = blogsResponse.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id,
          comments: blog.comments || [],
          likedBy: blog.likedBy || [],
          commentCount: blog.commentCount ?? (blog.comments ? blog.comments.length : 0),
          status: blog.status || 'published' // Ensure status is set
        }));
        console.log('Mapped blogs:', mappedBlogs);
        setBlogs(mappedBlogs);
        
        // Update hasMore based on pagination
        setHasMore(blogsResponse.pagination?.next ? true : false);
      } else {
        console.log('No blogs data received');
        setBlogs([]);
      }

      // Fetch ebooks
      const ebooksResponse = await ebookService.getAll();
      if (ebooksResponse && ebooksResponse.data) {
        // Ensure each ebook has an id property that matches _id
        const mappedEbooks = ebooksResponse.data.map((ebook: any) => ({
          ...ebook,
          id: ebook._id || ebook.id
        }));
        setEbooks(mappedEbooks);
      }

      // Fetch ads
      console.log('Fetching ads...');
      const adsResponse = await adService.getAll();
      console.log('Raw ads response:', adsResponse);
      
      if (adsResponse && Array.isArray(adsResponse)) {
        const mappedAds = adsResponse.map(mapAdFromAPI).filter(Boolean) as Ad[];
        console.log('Mapped ads:', mappedAds);
        setAds(mappedAds);
      } else {
        console.log('No ads found or invalid response');
        setAds([]);
      }
      
      return true;
    } catch (error) {
      console.error('Error refreshing data:', error);
      return false;
    }
  };

  // Load more blogs for infinite scroll
  const loadMoreBlogs = async (): Promise<void> => {
    if (isLoadingMore || !hasMore) return;
    
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const params: any = { page: nextPage, limit: 20 };
      
      if (activeCategory) {
        params.categoryId = activeCategory;
      }
      
      const blogsResponse = await blogService.getAll(params);
      
      if (blogsResponse && blogsResponse.data) {
        const newBlogs = blogsResponse.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id,
          comments: blog.comments || [],
          likedBy: blog.likedBy || [],
          commentCount: blog.commentCount ?? (blog.comments ? blog.comments.length : 0), // <-- Add this line
        }));
        
        setBlogs(prev => [...prev, ...newBlogs]);
        setCurrentPage(nextPage);
        setHasMore(blogsResponse.pagination?.next ? true : false);
      }
    } catch (error) {
      console.error('Error loading more blogs:', error);
      toast.error('Failed to load more blogs');
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Filter blogs by category
  const filterBlogsByCategory = async (categoryId: string | null) => {
    setCurrentCategoryId(categoryId);
    setActiveCategory(categoryId);
    
    // Reset pagination and reload blogs for the new category
    setCurrentPage(1);
    setHasMore(true);
    
    try {
      const params: any = { page: 1, limit: 20 };
      if (categoryId) {
        params.categoryId = categoryId;
      }
      
      const blogsResponse = await blogService.getAll(params);
      
      if (blogsResponse && blogsResponse.data) {
        const mappedBlogs = blogsResponse.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id,
          comments: blog.comments || [],
          likedBy: blog.likedBy || [],
          commentCount: blog.commentCount ?? (blog.comments ? blog.comments.length : 0), // <-- Add this line
        }));
        
        setBlogs(mappedBlogs);
        setHasMore(blogsResponse.pagination?.next ? true : false);
      }
    } catch (error) {
      console.error('Error filtering blogs by category:', error);
      toast.error('Failed to filter blogs');
    }
  };

  // Get blog by ID
  const getBlogById = (id: string) => {
    const blog = blogs.find(blog => blog.id === id);
    
    // If blog exists but comments is undefined, initialize it as an empty array
    if (blog) {
      return {
        ...blog,
        comments: blog.comments || [],
        likedBy: blog.likedBy || []
      };
    }
    
    return blog;
  };

  // Get blogs by category
  const getBlogsByCategory = (categoryId: string) => {
    return blogs.filter(blog => blog.categoryId === categoryId);
  };

  // Get categories with blog counts
  const getCategoriesWithCounts = () => {
    return categories.map(category => ({
      ...category,
      blogCount: blogs.filter(blog => blog.categoryId === category.id).length
    }));
  };

  // Get categories with ebook counts
  const getCategoriesWithEbookCounts = () => {
    return categories.map(category => ({
      ...category,
      ebookCount: ebooks.filter(ebook => ebook.categoryId === category.id).length
    }));
  };

  // Fetch all categories
  const fetchAllCategories = async (): Promise<void> => {
    try {
      const categoriesData = await categoryService.getAll();
      
      // Map the categories and ensure id is available (MongoDB uses _id)
      const mappedCategories = categoriesData.map((category: any) => ({
        ...category,
        id: category._id || category.id // Use _id if available, otherwise use existing id
      }));
      
      setCategories(mappedCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to fetch categories');
    }
  };
  
  // Add a new category
  const addCategory = async (category: any): Promise<void> => {
    try {
      const newCategory = await categoryService.create(category);
      
      // Ensure the category has an id property (MongoDB _id)
      const categoryWithId = {
        ...newCategory,
        id: newCategory._id || newCategory.id
      };
      
      setCategories([...categories, categoryWithId]);
      toast.success('Category created successfully!');
    } catch (error) {
      console.error('Error adding category:', error);
      toast.error('Failed to create category');
      throw error;
    }
  };
  
  // Update a category
  const updateCategory = async (id: string, category: any): Promise<void> => {
    try {
      const updatedCategory = await categoryService.update(id, category);
      
      // Ensure the category has an id property
      const categoryWithId = {
        ...updatedCategory,
        id: updatedCategory._id || updatedCategory.id
      };
      
      setCategories(categories.map(cat => cat.id === id ? categoryWithId : cat));
      toast.success('Category updated successfully!');
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Failed to update category');
      throw error;
    }
  };
  
  // Delete a category
  const deleteCategory = async (id: string): Promise<void> => {
    try {
      await categoryService.delete(id);
      setCategories(categories.filter(cat => cat.id !== id));
      toast.success('Category deleted successfully!');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
      throw error;
    }
  };

  // Add a new blog
  const addBlog = async (blog: any) => {
    try {
      const newBlog = await blogService.create(blog);
      // Ensure the new blog has an id property and initialize comments and likedBy
      const blogWithId = {
        ...newBlog,
        id: newBlog._id || newBlog.id,
        comments: [],
        likedBy: []
      };
      setBlogs([blogWithId, ...blogs]);
      await refreshData(); // Refresh all data after adding a blog
      toast.success('Blog published successfully!');
    } catch (error) {
      console.error('Error adding blog:', error);
      toast.error('Failed to publish blog');
    }
  };

  // Update an existing blog
  const updateBlog = async (id: string, blog: any) => {
    try {
      const updatedBlog = await blogService.update(id, blog);
      // Ensure the updated blog has an id property
      const blogWithId = {
        ...updatedBlog,
        id: updatedBlog._id || updatedBlog.id,
        comments: updatedBlog.comments || [],
        likedBy: updatedBlog.likedBy || []
      };
      setBlogs(blogs.map(b => (b.id === id ? blogWithId : b)));
      toast.success('Blog updated successfully!');
    } catch (error) {
      console.error('Error updating blog:', error);
      toast.error('Failed to update blog');
    }
  };

  // Delete a blog
  const deleteBlog = async (id: string) => {
    try {
      await blogService.delete(id);
      setBlogs(blogs.filter(blog => blog.id !== id));
      toast.success('Blog deleted successfully!');
    } catch (error) {
      console.error('Error deleting blog:', error);
      toast.error('Failed to delete blog');
    }
  };

  // Like a blog
  const likeBlog = async (blogId: string, userId: string) => {
    try {
      const blog = getBlogById(blogId);
      
      if (!blog) {
        toast.error('Blog not found');
        return;
      }
      
      // Check if user has already liked this blog
      const likedBy = blog.likedBy || [];
      if (likedBy.includes(userId)) {
        toast.info('You already liked this blog');
        return;
      }
      
      const updatedBlog = await blogService.like(blogId);
      
      // Update blogs state with new like count and add userId to likedBy
      setBlogs(
        blogs.map(blog =>
          blog.id === blogId ? { 
            ...blog, 
            likes: updatedBlog.likes,
            likedBy: [...(blog.likedBy || []), userId]
          } : blog
        )
      );
      
      toast.success('Blog liked successfully!');
    } catch (error) {
      console.error('Error liking blog:', error);
      toast.error('Failed to like the blog');
    }
  };

  // Add a comment to a blog
  const addComment = async (blogId: string, commentData: any) => {
    try {
      const newComment = await blogService.addComment(blogId, commentData.content);
      
      // Ensure that the blog object has a comments array
      setBlogs(
        blogs.map(blog => {
          if (blog.id === blogId) {
            // Initialize comments array if it doesn't exist
            const currentComments = blog.comments || [];
            return {
              ...blog,
              comments: [...currentComments, newComment]
            };
          }
          return blog;
        })
      );
      
      toast.success('Comment added successfully!');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  // Add a new ebook
  const addEbook = async (ebook: any) => {
    try {
      const newEbook = await ebookService.create(ebook);
      // Ensure the new ebook has an id property
      const ebookWithId = {
        ...newEbook,
        id: newEbook._id || newEbook.id
      };
      setEbooks([ebookWithId, ...ebooks]);
      await refreshData(); // Refresh all data after adding an ebook
      toast.success('eBook submitted for approval!');
    } catch (error) {
      console.error('Error adding ebook:', error);
      toast.error('Failed to submit eBook');
    }
  };

  // Approve an ebook
  const approveEbook = async (ebookId: string) => {
    try {
      const updatedEbook = await ebookService.approve(ebookId);
      setEbooks(ebooks.map(book => book.id === ebookId ? updatedEbook : book));
      toast.success('eBook approved successfully!');
    } catch (error) {
      console.error('Error approving ebook:', error);
      toast.error('Failed to approve eBook');
    }
  };

  // Submit a buy request for an ebook
  const submitBuyRequest = async (ebookId: string, message: string) => {
    try {
      await ebookService.submitBuyRequest(ebookId, message);
      
      // If user is logged in, log a share transaction to earn coins
      if (user) {
        try {
          await coinService.logBlogShare(ebookId, "Ebook purchase");
        } catch (error) {
          console.error('Error logging coin transaction:', error);
        }
      }
      
      toast.success('Purchase request submitted!');
      toast.success('You earned 5 coins for this purchase!');
    } catch (error) {
      console.error('Error submitting buy request:', error);
      toast.error('Failed to submit purchase request');
      throw error;
    }
  };
  
  // Get buy requests for an ebook
  const getEbookBuyRequests = async (ebookId: string): Promise<BuyRequest[]> => {
    try {
      return await ebookService.getBuyRequests(ebookId);
    } catch (error) {
      console.error('Error fetching buy requests:', error);
      toast.error('Failed to fetch buy requests');
      return [];
    }
  };
  
  // Approve a buy request
  const approveBuyRequest = async (requestId: string): Promise<void> => {
    try {
      await ebookService.approveBuyRequest(requestId);
      toast.success('Purchase request approved!');
    } catch (error) {
      console.error('Error approving buy request:', error);
      toast.error('Failed to approve purchase request');
      throw error;
    }
  };

  // Reject a buy request
  const rejectBuyRequest = async (requestId: string): Promise<void> => {
    try {
      await ebookService.rejectBuyRequest(requestId);
      toast.success('Purchase request rejected!');
    } catch (error) {
      console.error('Error rejecting buy request:', error);
      toast.error('Failed to reject purchase request');
      throw error;
    }
  };

  // Get my purchases
  const getMyPurchases = async (): Promise<any[]> => {
    try {
      console.log('BlogContext: Getting my purchases...');
      const purchases = await ebookService.getMyPurchases();
      console.log('BlogContext: My purchases result:', purchases);
      return purchases;
    } catch (error) {
      console.error('Error fetching my purchases:', error);
      toast.error('Failed to fetch my purchases');
      return [];
    }
  };

  // Get purchase status
  const getPurchaseStatus = async (ebookId: string): Promise<any> => {
    try {
      console.log('BlogContext: Getting purchase status for:', ebookId);
      const status = await ebookService.getPurchaseStatus(ebookId);
      console.log('BlogContext: Purchase status result:', status);
      return status;
    } catch (error) {
      console.error('Error fetching purchase status:', error);
      toast.error('Failed to fetch purchase status');
      return {};
    }
  };
  
  // Fetch all ads
  const fetchAllAds = async (): Promise<void> => {
    try {
      const adsResponse = await adService.getAll();
      console.log('Raw ads response in fetchAllAds:', adsResponse);
      
      if (adsResponse && Array.isArray(adsResponse)) {
        const mappedAds = adsResponse.map(mapAdFromAPI).filter(Boolean) as Ad[];
        console.log('Mapped ads in fetchAllAds:', mappedAds);
        setAds(mappedAds);
      } else {
        console.log('No ads or invalid response');
        setAds([]);
      }
    } catch (error) {
      console.error('Error fetching ads:', error);
      toast.error('Failed to fetch ads');
    }
  };
  
  // Add a new ad - Fixed to handle direct API response
  const addAd = async (adData: any): Promise<void> => {
    try {
      console.log('Creating ad with data:', adData);
      const response = await adService.create(adData);
      console.log('API create response:', response);
      
      // The API returns the ad data directly, not wrapped in a data property
      const newAd = response;
      
      console.log('Processing ad data:', newAd);
      
      if (!newAd) {
        throw new Error('No ad data returned from server');
      }
      
      const mappedAd = mapAdFromAPI(newAd);
      console.log('Mapped new ad:', mappedAd);
      
      if (mappedAd) {
        setAds(prev => [mappedAd, ...prev]);
        toast.success('Ad created successfully!');
      } else {
        throw new Error('Failed to process ad data');
      }
    } catch (error) {
      console.error('Error adding ad:', error);
      toast.error('Failed to create ad');
      throw error;
    }
  };
  
  // Update an ad - Fixed to handle direct API response
  const updateAd = async (id: string, adData: any): Promise<void> => {
    try {
      const response = await adService.update(id, adData);
      
      // The API returns the ad data directly, not wrapped in a data property
      const updatedAd = response;
      
      const mappedAd = mapAdFromAPI(updatedAd);
      if (mappedAd) {
        setAds(prev => prev.map(ad => ad.id === id ? mappedAd : ad));
        toast.success('Ad updated successfully!');
      } else {
        throw new Error('Failed to process updated ad data');
      }
    } catch (error) {
      console.error('Error updating ad:', error);
      toast.error('Failed to update ad');
      throw error;
    }
  };
  
  // Delete an ad
  const deleteAd = async (id: string): Promise<void> => {
    try {
      await adService.delete(id);
      setAds(prev => prev.filter(ad => ad.id !== id));
      toast.success('Ad deleted successfully!');
    } catch (error) {
      console.error('Error deleting ad:', error);
      toast.error('Failed to delete ad');
      throw error;
    }
  };

  // Get ads by position with enhanced filtering
  const getAdsByPosition = (position: string): Ad[] => {
    const now = new Date();
    console.log('Filtering ads for position:', position);
    console.log('Current time:', now);
    console.log('All ads before filtering:', ads);
    
    const filtered = ads.filter(ad => {
      const isCorrectPosition = ad.position === position;
      const isActive = ad.active;
      const startDate = new Date(ad.startDate);
      const endDate = new Date(ad.endDate);
      const isWithinDateRange = startDate <= now && endDate >= now;
      
      console.log(`Ad ${ad.id}:`, {
        title: ad.title,
        position: ad.position,
        isCorrectPosition,
        isActive,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        isWithinDateRange,
        passes: isCorrectPosition && isActive && isWithinDateRange
      });
      
      return isCorrectPosition && isActive && isWithinDateRange;
    });
    
    console.log('Filtered ads result:', filtered);
    return filtered;
  };
  
  // Fetch all transactions with pagination support
  const fetchTransactions = async (queryParams?: string): Promise<{ data: Transaction[], pagination: any, count: number }> => {
    try {
      const response = await coinService.getAllTransactions(queryParams);
      if (response && response.data) {
        return {
          data: response.data,
          pagination: response.pagination,
          count: response.count
        };
      }
      return { data: [], pagination: {}, count: 0 };
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to fetch transactions');
      return { data: [], pagination: {}, count: 0 };
    }
  };
  
  // Process a transaction
  const processTransaction = async (id: string, status: string): Promise<void> => {
    try {
      await coinService.processTransaction(id, status);
      toast.success('Transaction processed successfully!');
    } catch (error) {
      console.error('Error processing transaction:', error);
      toast.error('Failed to process transaction');
      throw error;
    }
  };
  
  // Update coin settings
  const updateCoinSettings = async (settings: any): Promise<void> => {
    try {
      await coinService.updateSettings(settings);
      toast.success('Coin settings updated successfully!');
    } catch (error) {
      console.error('Error updating coin settings:', error);
      toast.error('Failed to update settings');
      throw error;
    }
  };

  // Fetch paginated blogs for admin use
  const fetchPaginatedBlogs = async (params?: any): Promise<{ blogs: Blog[], pagination: any, count: number }> => {
    try {
      const response = await blogService.getAll(params);
      if (response && response.data) {
        const mappedBlogs = response.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id,
          comments: blog.comments || [],
          likedBy: blog.likedBy || [],
          commentCount: blog.commentCount ?? (blog.comments ? blog.comments.length : 0), // <-- Add this line
        }));
        return {
          blogs: mappedBlogs,
          pagination: response.pagination,
          count: response.count
        };
      }
      return { blogs: [], pagination: {}, count: 0 };
    } catch (error) {
      console.error('Error fetching paginated blogs:', error);
      toast.error('Failed to fetch paginated blogs');
      return { blogs: [], pagination: {}, count: 0 };
    }
  };

  // Get user's liked blogs
  const getUserLikedBlogs = async (): Promise<Blog[]> => {
    if (!user) {
      toast.error('User not logged in');
      return [];
    }
    try {
      const response = await blogService.getUserLikedBlogs();
      if (response && response.data) {
        return response.data.map((blog: any) => ({
          ...blog,
          id: blog._id || blog.id,
          comments: blog.comments || [],
          likedBy: blog.likedBy || []
        }));
      }
      return [];
    } catch (error) {
      console.error('Error fetching user liked blogs:', error);
      toast.error('Failed to fetch user liked blogs');
      return [];
    }
  };

  return (
    <BlogContext.Provider
      value={{
        blogs,
        featuredBlogs,
        filteredBlogs,
        categories,
        ebooks,
        ads,
        isLoading,
        isLoadingMore,
        hasMore,
        activeCategory,
        currentCategoryId,
        setActiveCategory,
        filterBlogsByCategory,
        loadMoreBlogs,
        addBlog,
        updateBlog,
        deleteBlog,
        archiveBlog: async (id) => {
          try {
            await blogService.archive(id);
            setBlogs(blogs.map(blog => 
              blog.id === id ? { ...blog, status: 'archived' } : blog
            ));
            toast.success('Blog archived successfully!');
          } catch (error) {
            console.error('Error archiving blog:', error);
            toast.error('Failed to archive blog');
          }
        },
        unarchiveBlog: async (id) => {
          try {
            await blogService.unarchive(id);
            setBlogs(blogs.map(blog => 
              blog.id === id ? { ...blog, status: 'published' } : blog
            ));
            toast.success('Blog unarchived successfully!');
          } catch (error) {
            console.error('Error unarchiving blog:', error);
            toast.error('Failed to unarchive blog');
          }
        },
        getUserBlogs: async (status) => {
          if (!user) {
            toast.error('User not logged in');
            return [];
          }
          try {
            const response = await blogService.getUserBlogs(status);
            console.log('getUserBlogs response:', response);
            // The API returns { success: true, count: number, data: array }
            if (response && response.data) {
              return response.data.map((blog: any) => ({
                ...blog,
                id: blog._id || blog.id,
                comments: blog.comments || [],
                likedBy: blog.likedBy || []
              }));
            }
            return [];
          } catch (error) {
            console.error('Error fetching user blogs:', error);
            toast.error('Failed to fetch user blogs');
            return [];
          }
        },
        getBlogById,
        getBlogsByCategory,
        getCategoriesWithCounts,
        getCategoriesWithEbookCounts,
        getUserLikedBlogs,
        likeBlog,
        addComment,
        addEbook,
        approveEbook,
        submitBuyRequest,
        getEbookBuyRequests,
        approveBuyRequest,
        rejectBuyRequest,
        getMyPurchases,
        getPurchaseStatus,
        fetchAllCategories,
        addCategory,
        updateCategory,
        deleteCategory,
        fetchAllAds,
        addAd,
        updateAd,
        deleteAd,
        getAdsByPosition,
        fetchTransactions,
        processTransaction,
        updateCoinSettings,
        refreshData,
        fetchPaginatedBlogs
      }}
    >
      {children}
    </BlogContext.Provider>
  );
};

export default BlogProvider;
