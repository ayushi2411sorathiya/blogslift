
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { useTheme } from '@/context/ThemeContext';
import { useSettings } from '@/context/SettingsContext';
import ProfileImageUpload from '@/components/ProfileImageUpload';
import DynamicSettings from '@/components/DynamicSettings';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Moon, Sun, LogOut, Trash2, Settings, Coins, Wallet, Edit, Archive, RotateCcw, Gift, Check, Copy, Eye, Heart, Globe, Info, User, SettingsIcon, Shield, BookOpen, MessageSquare } from 'lucide-react';
import BlogCard from '@/components/BlogCard';
import { toast } from 'sonner';
import { showErrorToast, showSuccessToast } from '@/utils/toastUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { userService, authService, coinService, blogService, commentService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';
import { formatSimpleText } from '@/utils/textUtils';
import { ebookService } from '@/services/api';

const Profile = () => {
  const navigate = useNavigate();
  const { user, isLoading: authLoading, logout, updateUserProfile } = useAuth();
  const { refreshData, isLoading, deleteBlog, archiveBlog, unarchiveBlog, getUserBlogs, getMyPurchases, getUserLikedBlogs } = useBlog();
  const { theme, toggleTheme } = useTheme();
  const { settings } = useSettings();
  
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('blogs');
  const [userBlogs, setUserBlogs] = useState<any[]>([]);
  const [archivedBlogs, setArchivedBlogs] = useState<any[]>([]);
  const [userEbooks, setUserEbooks] = useState<any[]>([]); 
  const [purchasedEbooks, setPurchasedEbooks] = useState<any[]>([]);
  const [referralInfo, setReferralInfo] = useState<any>(null);
  const [userLikes, setUserLikes] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [userComments, setUserComments] = useState<any[]>([]);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phoneNumber: (user as any)?.phoneNumber || '',
    country: (user as any)?.country || '',
    city: (user as any)?.city || '',
    address: (user as any)?.address || '',
    postalCode: (user as any)?.postalCode || '',
    profileImage: user?.profileImage || '',
    bio: (user as any)?.bio || ''
  });
  const [deleteReason, setDeleteReason] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const tabsListRef = useRef<HTMLDivElement | null>(null);
  
  // Lazy loading states
  const [isLoadingEbooks, setIsLoadingEbooks] = useState(false);
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isLoadingLikes, setIsLoadingLikes] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  
  // Pagination states for eBooks
  const [ebooksCurrentPage, setEbooksCurrentPage] = useState(1);
  const [purchasedEbooksCurrentPage, setPurchasedEbooksCurrentPage] = useState(1);
  const ebooksPerPage = 6;
  
  useEffect(() => {
    const fetchUserContent = async () => {
      if (user) {
        setIsLoadingData(true);
        try {
          console.log('Profile: Fetching user content...');
          
          // Fetch only essential data initially, lazy load the rest
          const [
            blogsResponse, 
            archivedResponse, 
            referralResponse
          ] = await Promise.all([
            blogService.getUserBlogs('published'),
            blogService.getUserBlogs('archived'),
            authService.getReferralInfo()
          ]);
          
          console.log('Profile: Blogs result:', blogsResponse);
          console.log('Profile: Archived result:', archivedResponse);
          console.log('Profile: Referral result:', referralResponse);
          
          // Handle blogs data
          if (blogsResponse && blogsResponse.data) {
            setUserBlogs(blogsResponse.data.map((blog: any) => ({
              ...blog,
              id: blog._id || blog.id
            })));
          }
          
          // Handle archived blogs data
          if (archivedResponse && archivedResponse.data) {
            setArchivedBlogs(archivedResponse.data.map((blog: any) => ({
              ...blog,
              id: blog._id || blog.id
            })));
          }
          
          // Handle referral data
          if (referralResponse) {
            setReferralInfo(referralResponse);
           } else {
            console.log('No referral response received');
            setReferralInfo(null);
          }
          
        } catch (error) {
          console.error('Error fetching user content:', error);
          toast.error('Failed to fetch your content');
          // Set default values to prevent loading states
          setReferralInfo(null);
          setTransactions([]);
        } finally {
          setIsLoadingData(false);
        }
      }
    };
    
    fetchUserContent();
  }, [user]);

  // Lazy loading functions
  const loadEbooks = async () => {
    if (userEbooks.length > 0 || isLoadingEbooks) return;
    setIsLoadingEbooks(true);
    try {
      const ebooksResponse = await userService.getUserEbooks();
      if (ebooksResponse) {
        setUserEbooks(ebooksResponse.map((ebook: any) => ({
          ...ebook,
          id: ebook._id || ebook.id
        })));
      }
    } catch (error) {
      console.error('Error loading ebooks:', error);
    } finally {
      setIsLoadingEbooks(false);
    }
  };

  // Trigger ebooks lazy load when tab is selected
  useEffect(() => {
    if (activeTab === 'ebooks') {
      loadEbooks();
    }
  }, [activeTab]);

  const loadPurchases = async () => {
    if (purchasedEbooks.length > 0 || isLoadingPurchases) return;
    setIsLoadingPurchases(true);
    try {
      const purchasesResponse = await getMyPurchases();
      if (purchasesResponse) {
        setPurchasedEbooks(purchasesResponse);
      }
    } catch (error) {
      console.error('Error loading purchases:', error);
    } finally {
      setIsLoadingPurchases(false);
    }
  };

  // Trigger purchased ebooks lazy load when tab is selected
  useEffect(() => {
    if (activeTab === 'purchased') {
      loadPurchases();
    }
  }, [activeTab]);

  const loadComments = async () => {
    if (userComments.length > 0 || isLoadingComments) return;
    setIsLoadingComments(true);
    try {
      const commentsResponse = await commentService.getUserComments();
      if (commentsResponse) {
        setUserComments(commentsResponse);
      }
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  // Trigger comments lazy load when tab is selected
  useEffect(() => {
    if (activeTab === 'comments') {
      loadComments();
    }
  }, [activeTab]);

  const loadLikes = async () => {
    if (userLikes.length > 0 || isLoadingLikes) return;
    setIsLoadingLikes(true);
    try {
      const likedBlogsResponse = await getUserLikedBlogs();
      if (likedBlogsResponse) {
        setUserLikes(likedBlogsResponse);
      }
    } catch (error) {
      console.error('Error loading likes:', error);
    } finally {
      setIsLoadingLikes(false);
    }
  };

  const loadTransactions = async () => {
    if (transactions.length > 0 || isLoadingTransactions) return;
    setIsLoadingTransactions(true);
    try {
      const transactionsResponse = await coinService.getMyTransactions();
      if (transactionsResponse) {
        setTransactions(transactionsResponse);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  useEffect(() => {
    if (!tabsListRef.current) return;
    const activeEl = tabsListRef.current.querySelector('[data-state="active"]') as HTMLElement | null;
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);
  
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name,
        email: user.email,
        phoneNumber: (user as any)?.phoneNumber || '',
        country: (user as any)?.country || '',
        city: (user as any)?.city || '',
        address: (user as any)?.address || '',
        postalCode: (user as any)?.postalCode || '',
        profileImage: user.profileImage || '',
        bio: (user as any)?.bio || ''
      });
    }
  }, [user]);
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  const handleDeleteAccount = async () => {
    try {
      await userService.deleteOwnAccountWithReason(deleteReason.trim());
      toast.success('Your account has been deleted successfully');
      logout();
      navigate('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account');
    } finally {
      setShowDeleteDialog(false);
    }
  };
  
  const handleProfileUpdate = async () => {
    setIsUpdating(true);
    try {
      const updateData: any = {
        name: profileData.name,
        phoneNumber: profileData.phoneNumber,
        country: profileData.country,
        city: profileData.city,
        address: profileData.address,
        postalCode: profileData.postalCode,
        bio: (profileData as any).bio || ''
      };
      
      if (selectedImageFile) {
        updateData.profileImage = selectedImageFile;
      }
      
      // Use context helper which calls the correct API and updates auth state
      await updateUserProfile(updateData);
      setSelectedImageFile(null);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsUpdating(false);
    }
  };
  
  const handleDeleteBlog = async (blogId: string) => {
    try {
      await deleteBlog(blogId);
      setUserBlogs(prev => prev.filter(blog => blog.id !== blogId));
      showSuccessToast('Blog deleted successfully');
    } catch (error) {
      console.error('Error deleting blog:', error);
      showErrorToast('Failed to delete blog');
    }
  };
  
  const handleArchiveBlog = async (blogId: string) => {
    try {
      await archiveBlog(blogId);
      const blogToArchive = userBlogs.find(blog => blog.id === blogId);
      if (blogToArchive) {
        setUserBlogs(prev => prev.filter(blog => blog.id !== blogId));
        setArchivedBlogs(prev => [...prev, { ...blogToArchive, status: 'archived' }]);
      }
      showSuccessToast('Blog archived successfully');
    } catch (error) {
      console.error('Error archiving blog:', error);
      showErrorToast('Failed to archive blog');
    }
  };
  
  const handleUnarchiveBlog = async (blogId: string) => {
    try {
      await unarchiveBlog(blogId);
      const blogToUnarchive = archivedBlogs.find(blog => blog.id === blogId);
      if (blogToUnarchive) {
        setArchivedBlogs(prev => prev.filter(blog => blog.id !== blogId));
        setUserBlogs(prev => [...prev, { ...blogToUnarchive, status: 'published' }]);
      }
      toast.success('Blog unarchived successfully');
    } catch (error) {
      console.error('Error unarchiving blog:', error);
      toast.error('Failed to unarchive blog');
    }
  };
  
  const handleEditBlog = (blogId: string) => {
    navigate(`/edit-blog/${blogId}`);
  };
  
  const handleDeleteEbook = async (ebookId: string) => {
    try {
      await ebookService.delete(ebookId);
      setUserEbooks(prev => prev.filter(ebook => ebook.id !== ebookId));
      showSuccessToast('eBook deleted successfully');
    } catch (error) {
      console.error('Error deleting ebook:', error);
      showErrorToast('Failed to delete ebook');
    }
  };
  
  const handleEditComment = (commentId: string) => {
    // Implement comment editing
    toast.info('Comment editing will be implemented soon');
  };
  
  const copyReferralLink = () => {
    if (referralInfo?.referralLink) {
      navigator.clipboard.writeText(referralInfo.referralLink);
      setCopied(true);
      toast.success('Referral link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  // Avoid running component logic until auth finished; render skeleton to prevent null access
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
        </div>
      </div>
    );
  }
  if (!user) {
    navigate('/login');
    return null;
  }

  // Debug logging
  console.log('Profile page - user:', user);
  console.log('Profile page - user name:', user.name);
  console.log('Profile page - user profileImage:', user.profileImage);

  if (isLoading || isLoadingData) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
          <Skeleton className="w-24 h-24 rounded-full" />
          <div className="flex-grow">
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64 mb-4" />
            <div className="flex gap-2 mb-4">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>
        </div>
        <Tabs defaultValue="blogs">
          <div className="relative">
            <div className="pointer-events-none absolute left-0 top-0 h-full w-6 bg-gradient-to-r from-background to-transparent z-10 hidden sm:block" />
            <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-background to-transparent z-10 hidden sm:block" />
            <TabsList className="w-full overflow-x-auto no-scrollbar mb-6 flex flex-nowrap gap-2 p-1 justify-start scroll-smooth snap-x snap-mandatory">
              <TabsTrigger value="blogs" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">My Blogs</TabsTrigger>
              <TabsTrigger value="archived" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">Archived</TabsTrigger>
              <TabsTrigger value="ebooks" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">My eBooks</TabsTrigger>
              <TabsTrigger value="purchased" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">Purchased eBooks</TabsTrigger>
              <TabsTrigger value="referrals" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">Referrals</TabsTrigger>
              {/* <TabsTrigger value="likes" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">My Likes</TabsTrigger> */}
              <TabsTrigger value="settings" className="shrink-0 min-w-max text-sm px-3 py-2 snap-start">Settings</TabsTrigger>
            </TabsList>
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* User Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
        <div className="relative group">
          <Avatar className="w-24 h-24 border-2 border-primary shadow-2xl group-hover:shadow-3xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 transform-gpu">
            <AvatarImage src={user.profileImage ? imageUtils.getImageUrl(user.profileImage) : undefined} alt={user.name || user.email || 'User'} />
            <AvatarFallback className="text-2xl font-bold bg-primary text-white">
              {(user.name || user.email || 'U').trim().charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {/* 3D Glow Effect */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl scale-150"></div>
        </div>
        
        <div className="flex-grow text-center md:text-left">
          <h1 className="text-3xl font-bold mb-2">{user.name}</h1>
          <p className="text-muted-foreground mb-4">{user.email}</p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-6">
            <div className="flex items-center bg-secondary/50 px-4 py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu group">
              <Coins className="mr-2 h-4 w-4 group-hover:animate-spin" />
              <span className="font-medium">{user.coins || 0} Coins</span>
            </div>
            <Button 
              variant="outline"
              onClick={() => navigate('/coins')}
              className="hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu"
            >
              Get Coins
            </Button>
            
            {/* <div className="flex items-center bg-secondary/50 px-4 py-2 rounded-lg">
              <span className="font-medium text-xs uppercase tracking-wide">
                {user.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div> */}
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <Button 
              onClick={() => navigate('/create-blog')}
              className="hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu"
            >
              Create Blog
            </Button>
            
            <Button 
              onClick={() => navigate('/create-ebook')} 
              variant="outline"
              className="hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu"
            >
              Create eBook
            </Button>
          </div>
        </div>
      </div>
      
      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <div className="relative">
            <div className="pointer-events-none absolute left-0 top-0 h-full w-6 bg-gradient-to-r from-background to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-background to-transparent z-10" />
            <TabsList ref={tabsListRef as any} className="mb-6 w-full overflow-x-auto no-scrollbar flex flex-nowrap gap-2 p-1 justify-start scroll-smooth snap-x snap-mandatory">
            <TabsTrigger value="blogs" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <Edit className="h-4 w-4" />
              <span className="whitespace-nowrap">My Blogs</span>
            </TabsTrigger>
            <TabsTrigger value="archived" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <Archive className="h-4 w-4" />
              <span className="whitespace-nowrap">Archived</span>
            </TabsTrigger>
            <TabsTrigger value="ebooks" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <BookOpen className="h-4 w-4" />
              <span className="whitespace-nowrap">My eBooks</span>
            </TabsTrigger>
            <TabsTrigger value="purchased" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <Wallet className="h-4 w-4" />
              <span className="whitespace-nowrap">Purchased eBooks</span>
            </TabsTrigger>
            <TabsTrigger value="comments" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <MessageSquare className="h-4 w-4" />
              <span className="whitespace-nowrap">My Comments</span>
            </TabsTrigger>
            <TabsTrigger value="referrals" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <Gift className="h-4 w-4" />
              <span className="whitespace-nowrap">Referrals</span>
            </TabsTrigger>
            {/* <TabsTrigger value="likes" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <Heart className="h-4 w-4" />
              <span className="whitespace-nowrap">My Likes</span>
            </TabsTrigger> */}
            <TabsTrigger value="settings" className="flex items-center gap-2 shrink-0 min-w-max text-sm px-3 py-2 snap-start">
              <SettingsIcon className="h-4 w-4" />
              <span className="whitespace-nowrap">Settings</span>
            </TabsTrigger>
          </TabsList>
          </div>
        
        {/* My Blogs Tab */}
        <TabsContent value="blogs">
          {userBlogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userBlogs.map(blog => (
                <Card key={blog.id} className="relative group bg-card border border-border/50 shadow-lg">
                  <div className="aspect-[16/9] relative overflow-hidden rounded-t-lg">
                    <img 
                      src={imageUtils.getImageUrl(blog.coverImage)} 
                      alt={blog.title} 
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = imageUtils.getPlaceholderUrl(300, 200, 'Blog Cover Not Found');
                      }}
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="group-hover:scale-110 transition-transform duration-300">
                        {blog.status === 'published' ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="truncate">{blog.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{blog.description}</CardDescription>
                  </CardHeader>
                  <CardFooter className="flex flex-wrap items-center justify-between gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditBlog(blog.id)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <div className="flex gap-2 flex-wrap">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleArchiveBlog(blog.id)}
                      >
                        <Archive className="mr-2 h-4 w-4" />
                        Archive
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setItemToDelete(blog.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{blog.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteBlog(blog.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">You haven't written any blogs yet</h3>
              <p className="text-muted-foreground mb-6">Share your knowledge with the community</p>
              <Button onClick={() => navigate('/create-blog')}>Create Your First Blog</Button>
            </div>
          )}
        </TabsContent>

        {/* Archived Blogs Tab */}
        <TabsContent value="archived">
          {archivedBlogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {archivedBlogs.map(blog => (
                <Card key={blog.id} className="relative group opacity-75">
                  <div className="aspect-[16/9] relative">
                    <img 
                      src={imageUtils.getImageUrl(blog.coverImage)} 
                      alt={blog.title} 
                      className="rounded-t-lg object-cover w-full h-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = imageUtils.getPlaceholderUrl(300, 200, 'Blog Cover Not Found');
                      }}
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary">Archived</Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="truncate">{blog.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{blog.description}</CardDescription>
                  </CardHeader>
                  <CardFooter className="flex flex-wrap items-center justify-between gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditBlog(blog.id)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <div className="flex gap-2 flex-wrap">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleUnarchiveBlog(blog.id)}
                      >
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Unarchive
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setItemToDelete(blog.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{blog.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteBlog(blog.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">No archived blogs</h3>
              <p className="text-muted-foreground">Your archived blogs will appear here</p>
            </div>
          )}
        </TabsContent>
        
        {/* My eBooks Tab */}
        <TabsContent value="ebooks">
          {isLoadingEbooks ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your eBooks...</p>
            </div>
          ) : userEbooks.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userEbooks
                  .slice((ebooksCurrentPage - 1) * ebooksPerPage, ebooksCurrentPage * ebooksPerPage)
                  .map(ebook => (
                  <Card key={ebook.id}>
                    <div className="aspect-[3/4] relative">
                      <img 
                        src={imageUtils.getImageUrl(ebook.coverImage)} 
                        alt={ebook.title} 
                        className="rounded-t-lg object-cover w-full h-full"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = imageUtils.getPlaceholderUrl(300, 400, 'eBook Cover Not Found');
                        }}
                      />
                      <div className="absolute top-2 right-2">
                        <Badge 
                          className={ebook.status === 'approved' ? 'bg-green-500' : 'bg-yellow-500'}
                        >
                          {ebook.status === 'approved' ? 'Approved' : 'Pending'}
                        </Badge>
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="truncate">{ebook.title}</CardTitle>
                      <CardDescription>{ebook.price} coins</CardDescription>
                    </CardHeader>
                    <CardFooter className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/ebook/${ebook.id}`)}
                        className="flex-1"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/edit-ebook/${ebook.id}`)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setItemToDelete(ebook.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete eBook</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{ebook.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteEbook(ebook.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </CardFooter>
                  </Card>
                ))}
              </div>
              
              {/* Pagination for My eBooks */}
              {Math.ceil(userEbooks.length / ebooksPerPage) > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setEbooksCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={ebooksCurrentPage === 1}
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    {Array.from({ length: Math.ceil(userEbooks.length / ebooksPerPage) }, (_, i) => i + 1)
                      .filter(page => page >= Math.max(1, ebooksCurrentPage - 2) && page <= Math.min(Math.ceil(userEbooks.length / ebooksPerPage), ebooksCurrentPage + 2))
                      .map(page => (
                        <Button
                          key={page}
                          variant={ebooksCurrentPage === page ? "default" : "outline"}
                          onClick={() => setEbooksCurrentPage(page)}
                          size="sm"
                        >
                          {page}
                        </Button>
                      ))}
                    
                    <Button
                      variant="outline"
                      onClick={() => setEbooksCurrentPage(prev => Math.min(prev + 1, Math.ceil(userEbooks.length / ebooksPerPage)))}
                      disabled={ebooksCurrentPage === Math.ceil(userEbooks.length / ebooksPerPage)}
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="text-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {ebooksCurrentPage} of {Math.ceil(userEbooks.length / ebooksPerPage)} • Showing {((ebooksCurrentPage - 1) * ebooksPerPage) + 1} - {Math.min(ebooksCurrentPage * ebooksPerPage, userEbooks.length)} of {userEbooks.length} eBooks
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">You haven't created any eBooks yet</h3>
              <p className="text-muted-foreground mb-6">Earn coins by selling your knowledge</p>
              <Button onClick={() => navigate('/create-ebook')}>Create Your First eBook</Button>
            </div>
          )}
        </TabsContent>
        
        {/* Purchased eBooks Tab */}
        <TabsContent value="purchased">
          {isLoadingPurchases ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your purchased eBooks...</p>
            </div>
          ) : purchasedEbooks.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {purchasedEbooks
                  .slice((purchasedEbooksCurrentPage - 1) * ebooksPerPage, purchasedEbooksCurrentPage * ebooksPerPage)
                  .map(purchase => {
                  const ebook = purchase.ebookId;
                  return (
                    <Card key={purchase._id}>
                      <div className="aspect-[3/4] relative">
                        <img 
                          src={imageUtils.getImageUrl(ebook.coverImage)} 
                          alt={ebook.title} 
                          className="rounded-t-lg object-cover w-full h-full"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = imageUtils.getPlaceholderUrl(300, 400, 'eBook Cover Not Found');
                          }}
                        />
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-green-500">Purchased</Badge>
                        </div>
                      </div>
                      <CardHeader>
                        <CardTitle className="truncate">{ebook.title}</CardTitle>
                        <CardDescription>
                          Purchased for {purchase.price} coins on {new Date(purchase.purchaseDate).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardFooter>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={async () => {
                            try {
                              const pdfBlob = await ebookService.viewPDF(ebook._id);
                              const blobUrl = URL.createObjectURL(pdfBlob);
                              window.open(blobUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
                              
                              // Clean up the blob URL after a delay
                              setTimeout(() => {
                                URL.revokeObjectURL(blobUrl);
                              }, 60000);
                            } catch (error) {
                              console.error('Error viewing eBook PDF:', error);
                              toast.error('Failed to view eBook PDF.');
                            }
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View eBook
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
              
              {/* Pagination for Purchased eBooks */}
              {Math.ceil(purchasedEbooks.length / ebooksPerPage) > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setPurchasedEbooksCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={purchasedEbooksCurrentPage === 1}
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    {Array.from({ length: Math.ceil(purchasedEbooks.length / ebooksPerPage) }, (_, i) => i + 1)
                      .filter(page => page >= Math.max(1, purchasedEbooksCurrentPage - 2) && page <= Math.min(Math.ceil(purchasedEbooks.length / ebooksPerPage), purchasedEbooksCurrentPage + 2))
                      .map(page => (
                        <Button
                          key={page}
                          variant={purchasedEbooksCurrentPage === page ? "default" : "outline"}
                          onClick={() => setPurchasedEbooksCurrentPage(page)}
                          size="sm"
                        >
                          {page}
                        </Button>
                      ))}
                    
                    <Button
                      variant="outline"
                      onClick={() => setPurchasedEbooksCurrentPage(prev => Math.min(prev + 1, Math.ceil(purchasedEbooks.length / ebooksPerPage)))}
                      disabled={purchasedEbooksCurrentPage === Math.ceil(purchasedEbooks.length / ebooksPerPage)}
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="text-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {purchasedEbooksCurrentPage} of {Math.ceil(purchasedEbooks.length / ebooksPerPage)} • Showing {((purchasedEbooksCurrentPage - 1) * ebooksPerPage) + 1} - {Math.min(purchasedEbooksCurrentPage * ebooksPerPage, purchasedEbooks.length)} of {purchasedEbooks.length} eBooks
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">No purchased eBooks</h3>
              <p className="text-muted-foreground mb-6">Your purchased eBooks will appear here</p>
              <Button onClick={() => navigate('/ebooks')}>Browse eBooks</Button>
            </div>
          )}
        </TabsContent>
        
        {/* Referrals Tab */}
        <TabsContent value="referrals">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Referral Code Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  Your Referral Code
                </CardTitle>
                <CardDescription>
                  Share this code with friends and earn coins when they join
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {referralInfo?.referralCode ? (
                  <>
                    <div className="flex items-center gap-2">
                      <Input
                        value={referralInfo.referralCode}
                        readOnly
                        className="font-mono text-lg"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={copyReferralLink}
                        className="min-w-[100px]"
                      >
                        {copied ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Referral Link:</span>
                      <span className="font-mono text-xs">
                        {window.location.origin}/register?ref={referralInfo.referralCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Coins className="h-4 w-4 text-yellow-500" />
                        <span>Total Referrals: {referralInfo?.referralCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Coins className="h-4 w-4 text-green-500" />
                        <span>Coins Earned: {(referralInfo?.referralCount || 0) * 1}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading referral information...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Referred Users Card */}
            <Card>
              <CardHeader>
                <CardTitle>Referred Users</CardTitle>
                <CardDescription>
                  People who joined using your referral code
                </CardDescription>
              </CardHeader>
              <CardContent>
                {referralInfo?.referredUsers && referralInfo.referredUsers.length > 0 ? (
                  <div className="space-y-3">
                    {referralInfo.referredUsers.map((referredUser: any) => (
                      <div key={referredUser._id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">{referredUser.name}</p>
                          <p className="text-sm text-muted-foreground">{referredUser.email}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            {new Date(referredUser.createdAt).toLocaleDateString()}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <Coins className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs">+1 coin</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No referrals yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Share your referral code with friends to start earning coins
                    </p>
                    <Button onClick={copyReferralLink} disabled={!referralInfo?.referralCode}>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Referral Link
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* My Comments Tab */}
        <TabsContent value="comments">
          {isLoadingComments ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your comments...</p>
            </div>
          ) : userComments.length > 0 ? (
            <div className="space-y-4">
              {userComments.map((comment) => (
                <Card key={comment._id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={comment.userImage} />
                          <AvatarFallback>{comment.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{comment.userName}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Comment on: <span className="font-medium">{comment.blogTitle || 'Unknown Blog'}</span>
                      </p>
                      <div className="text-sm" dangerouslySetInnerHTML={{ __html: formatSimpleText(comment.content) }} />
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/blog/${comment.blogSlug || comment.blogId}`)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Blog
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditComment(comment._id)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">You haven't made any comments yet</h3>
              <p className="text-muted-foreground mb-6">Start engaging with the community by commenting on blogs</p>
              <Button onClick={() => navigate('/')}>Browse Blogs</Button>
            </div>
          )}
        </TabsContent>
        
        {/* My Likes Tab */}
        {/* <TabsContent value="likes">
          {userLikes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userLikes.map(blog => (
                <Card key={blog.id} className="relative group">
                  <div className="aspect-[16/9] relative">
                    <img 
                      src={imageUtils.getImageUrl(blog.coverImage)} 
                      alt={blog.title} 
                      className="rounded-t-lg object-cover w-full h-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = imageUtils.getPlaceholderUrl(300, 200, 'Blog Cover Not Found');
                      }}
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="bg-red-500 text-white">
                        <Heart className="mr-1 h-3 w-3" />
                        Liked
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="truncate">{blog.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{blog.description}</CardDescription>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>By {blog.authorName}</span>
                      <span>•</span>
                      <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                    </div>
                  </CardHeader>
                  <CardFooter>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate(`/blog/${blog.id}`)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Blog
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">You haven't liked any blogs yet</h3>
              <p className="text-muted-foreground mb-6">Start exploring and like the blogs you enjoy</p>
              <Button onClick={() => navigate('/')}>Browse Blogs</Button>
            </div>
          )}
        </TabsContent> */}
        
        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Profile Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User size={20} />
                  Profile Information
                </CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input 
                    id="name" 
                    value={profileData.name} 
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={profileData.email}
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    value={profileData.phoneNumber}
                    onChange={(e) => setProfileData({...profileData, phoneNumber: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" value={profileData.country} onChange={(e) => setProfileData({ ...profileData, country: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" value={profileData.city} onChange={(e) => setProfileData({ ...profileData, city: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={profileData.address} onChange={(e) => setProfileData({ ...profileData, address: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal">Postal Code</Label>
                    <Input id="postal" value={profileData.postalCode} onChange={(e) => setProfileData({ ...profileData, postalCode: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <textarea id="bio" className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={(profileData as any).bio || ''} onChange={(e) => setProfileData({ ...profileData, bio: e.target.value } as any)} placeholder="Tell others about yourself (max 1000 characters)" />
                </div>
                <div className="space-y-2">
                  <Label>Profile Image</Label>
                  <ProfileImageUpload
                    currentImage={profileData.profileImage}
                    onImageChange={setSelectedImageFile}
                    userName={profileData.name}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={handleProfileUpdate} 
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardFooter>
            </Card>
            
            {/* Preferences */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <SettingsIcon size={20} />
                    Preferences
                  </CardTitle>
                  <CardDescription>Manage your account settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Dark Mode</h4>
                      <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Sun className="h-4 w-4" />
                      <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
                      <Moon className="h-4 w-4" />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <h4 className="font-medium">Email Notifications</h4>
                      <p className="text-sm text-muted-foreground">Receive emails about new content</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
              
              {/* Update Password */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield size={20} />
                    Security
                  </CardTitle>
                  <CardDescription>Manage your account security</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!showPasswordForm ? (
                    <Button size="sm" variant="outline" onClick={() => setShowPasswordForm(true)}>Update Password</Button>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                      </div>
                    </>
                  )}
                </CardContent>
                {showPasswordForm && (
                  <CardFooter className="flex gap-2">
                    <Button size="sm" onClick={async () => {
                      if (!currentPassword || !newPassword) {
                        toast.error('Please fill both password fields');
                        return;
                      }
                      if (newPassword.length < 6) {
                        toast.error('New password must be at least 6 characters');
                        return;
                      }
                      setIsUpdatingPassword(true);
                      try {
                        await authService.updatePassword(currentPassword, newPassword);
                        setCurrentPassword('');
                        setNewPassword('');
                        setShowPasswordForm(false);
                        toast.success('Password updated');
                      } catch (e: any) {
                        const msg = e?.response?.data?.message || 'Failed to update password';
                        toast.error(msg);
                      } finally {
                        setIsUpdatingPassword(false);
                      }
                    }} disabled={isUpdatingPassword}>
                      {isUpdatingPassword ? 'Updating...' : 'Save Password'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setShowPasswordForm(false); setCurrentPassword(''); setNewPassword(''); }} disabled={isUpdatingPassword}>
                      Cancel
                    </Button>
                  </CardFooter>
                )}
              </Card>

              {/* Account Actions */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive flex items-center gap-2">
                    <Shield size={20} />
                    Danger Zone
                  </CardTitle>
                  <CardDescription>Irreversible account actions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Log out from all devices</h4>
                      <p className="text-sm text-muted-foreground">End all active sessions</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={async () => {
                      try {
                        await authService.logoutAll();
                        toast.success('Logged out from all devices');
                        logout();
                        navigate('/');
                      } catch (e) {
                        toast.error('Failed to logout from all devices');
                      }
                    }}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out all
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Delete Account</h4>
                      <p className="text-sm text-muted-foreground">Permanently delete your account and data</p>
                    </div>
                    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Account
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Account</AlertDialogTitle>
                          <AlertDialogDescription>
                            Please tell us why you're deleting your account (optional).
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="space-y-2">
                          <Label htmlFor="reason">Reason</Label>
                          <Input id="reason" value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} placeholder="Your reason" />
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
