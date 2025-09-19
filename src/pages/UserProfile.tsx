import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useSettings } from '@/context/SettingsContext';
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  User, 
  BookOpen, 
  Edit, 
  Eye, 
  Calendar,
  MapPin,
  Mail,
  Globe
} from 'lucide-react';
import BlogCard from '@/components/BlogCard';
import { searchService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';
import { toast } from 'sonner';
import { formatSimpleText } from '@/utils/textUtils';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt: string;
  country?: string;
  city?: string;
  blogCount: number;
  ebookCount: number;
  bio?: string;
}

interface Blog {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
  slug: string;
  createdAt: string;
  authorName: string;
  authorImage: string;
}

interface Ebook {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
  price: number;
  createdAt: string;
  authorName: string;
  authorImage: string;
}

const UserProfile: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const { settings } = useSettings();
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userBlogs, setUserBlogs] = useState<Blog[]>([]);
  const [userEbooks, setUserEbooks] = useState<Ebook[]>([]);
  const [activeTab, setActiveTab] = useState('blogs');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(false);
  const [isLoadingEbooks, setIsLoadingEbooks] = useState(false);
  
  // Pagination states
  const [blogsPage, setBlogsPage] = useState(1);
  const [ebooksPage, setEbooksPage] = useState(1);
  const [blogsPagination, setBlogsPagination] = useState<any>(null);
  const [ebooksPagination, setEbooksPagination] = useState<any>(null);
  const itemsPerPage = 6;

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
    }
  }, [userId]);

  useEffect(() => {
    if (userProfile && activeTab === 'blogs') {
      fetchUserBlogs();
    }
  }, [userProfile, activeTab, blogsPage]);

  useEffect(() => {
    if (userProfile && activeTab === 'ebooks') {
      fetchUserEbooks();
    }
  }, [userProfile, activeTab, ebooksPage]);

  const fetchUserProfile = async () => {
    if (!userId) return;
    
    setIsLoading(true);
    try {
      console.log('Fetching profile for user ID:', userId);
      const profile = await searchService.getUserPublicProfile(userId);
      console.log('Profile received:', profile);
      setUserProfile(profile);
    } catch (error: any) {
      console.error('Error fetching user profile:', error);
      const errorMessage = error?.response?.data?.message || 'Failed to load user profile';
      toast.error(errorMessage);
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserBlogs = async () => {
    if (!userId) return;
    
    setIsLoadingBlogs(true);
    try {
      const response = await searchService.getUserPublicBlogs(userId, blogsPage, itemsPerPage);
      setUserBlogs(response.data);
      setBlogsPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching user blogs:', error);
      toast.error('Failed to load user blogs');
    } finally {
      setIsLoadingBlogs(false);
    }
  };

  const fetchUserEbooks = async () => {
    if (!userId) return;
    
    setIsLoadingEbooks(true);
    try {
      const response = await searchService.getUserPublicEbooks(userId, ebooksPage, itemsPerPage);
      setUserEbooks(response.data);
      setEbooksPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching user ebooks:', error);
      toast.error('Failed to load user ebooks');
    } finally {
      setIsLoadingEbooks(false);
    }
  };

  const handleBlogClick = (blogId: string) => {
    navigate(`/blog/${blogId}`);
  };

  const handleEbookClick = (ebookId: string) => {
    navigate(`/ebook/${ebookId}`);
  };

  if (isLoading) {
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
          <TabsList className="mb-6">
            <TabsTrigger value="blogs">Blogs</TabsTrigger>
            <TabsTrigger value="ebooks">eBooks</TabsTrigger>
          </TabsList>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        </Tabs>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">User not found</h1>
        <p className="text-muted-foreground mb-6">The user you're looking for doesn't exist or is not available.</p>
        <Button onClick={() => navigate('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Home
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => navigate(-1)}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      {/* User Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
        <div className="relative group">
          <Avatar className="w-24 h-24 border-2 border-primary shadow-2xl">
            <AvatarImage 
              src={userProfile.profileImage ? imageUtils.getImageUrl(userProfile.profileImage) : undefined} 
              alt={userProfile.name} 
            />
            <AvatarFallback className="text-2xl font-bold bg-primary text-white">
              {userProfile.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
        
        <div className="flex-grow text-center md:text-left">
          <h1 className="text-3xl font-bold mb-2">{userProfile.name}</h1>
          <div className="flex items-center justify-center md:justify-start gap-4 mb-4 text-muted-foreground">
            <div className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              <span className="text-sm">{userProfile.email}</span>
            </div>
            {userProfile.country && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{userProfile.country}{userProfile.city && `, ${userProfile.city}`}</span>
              </div>
            )}
          </div>
          {userProfile.bio && (
            <div 
              className="text-sm text-muted-foreground mb-4 max-w-2xl"
              dangerouslySetInnerHTML={{ __html: formatSimpleText(userProfile.bio) }}
            />
          )}
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-6">
            <div className="flex items-center bg-secondary/50 px-4 py-2 rounded-lg">
              <BookOpen className="mr-2 h-4 w-4" />
              <span className="font-medium">{userProfile.blogCount} Blogs</span>
            </div>
            
            <div className="flex items-center bg-secondary/50 px-4 py-2 rounded-lg">
              <Edit className="mr-2 h-4 w-4" />
              <span className="font-medium">{userProfile.ebookCount} eBooks</span>
            </div>
            
            <div className="flex items-center bg-secondary/50 px-4 py-2 rounded-lg">
              <Calendar className="mr-2 h-4 w-4" />
              <span className="font-medium">
                Joined {new Date(userProfile.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="blogs" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            <span>Blogs ({userProfile.blogCount})</span>
          </TabsTrigger>
          <TabsTrigger value="ebooks" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            <span>eBooks ({userProfile.ebookCount})</span>
          </TabsTrigger>
        </TabsList>
        
        {/* Blogs Tab */}
        <TabsContent value="blogs">
          {isLoadingBlogs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 w-full rounded-xl" />
              ))}
            </div>
          ) : userBlogs.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userBlogs.map(blog => (
                  <Card key={blog._id} className="relative group bg-card border border-border/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <div className="aspect-[16/9] relative overflow-hidden rounded-t-lg">
                      <img 
                        src={imageUtils.getImageUrl(blog.coverImage)} 
                        alt={blog.title} 
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = imageUtils.getPlaceholderUrl(300, 200, 'Blog Cover Not Found');
                        }}
                      />
                    </div>
                    <CardHeader>
                      <CardTitle className="truncate">{blog.title}</CardTitle>
                      <CardDescription className="line-clamp-2">{blog.description}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                      <Button 
                        className="w-full"
                        onClick={() => handleBlogClick(blog._id)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Read Blog
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
              
              {/* Pagination for Blogs */}
              {blogsPagination && blogsPagination.totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setBlogsPage(prev => Math.max(prev - 1, 1))}
                      disabled={blogsPage === 1}
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    {Array.from({ length: blogsPagination.totalPages }, (_, i) => i + 1)
                      .filter(page => page >= Math.max(1, blogsPage - 2) && page <= Math.min(blogsPagination.totalPages, blogsPage + 2))
                      .map(page => (
                        <Button
                          key={page}
                          variant={blogsPage === page ? "default" : "outline"}
                          onClick={() => setBlogsPage(page)}
                          size="sm"
                        >
                          {page}
                        </Button>
                      ))}
                    
                    <Button
                      variant="outline"
                      onClick={() => setBlogsPage(prev => Math.min(prev + 1, blogsPagination.totalPages))}
                      disabled={blogsPage === blogsPagination.totalPages}
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No blogs published yet</h3>
              <p className="text-muted-foreground">This user hasn't published any blogs yet.</p>
            </div>
          )}
        </TabsContent>
        
        {/* eBooks Tab */}
        <TabsContent value="ebooks">
          {isLoadingEbooks ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          ) : userEbooks.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userEbooks.map(ebook => (
                  <Card key={ebook._id} className="relative group bg-card border border-border/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <div className="aspect-[3/4] relative overflow-hidden rounded-t-lg">
                      <img 
                        src={imageUtils.getImageUrl(ebook.coverImage)} 
                        alt={ebook.title} 
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = imageUtils.getPlaceholderUrl(300, 400, 'eBook Cover Not Found');
                        }}
                      />
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-500">
                          {ebook.price} coins
                        </Badge>
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="truncate">{ebook.title}</CardTitle>
                      <CardDescription className="line-clamp-2">{ebook.description}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                      <Button 
                        className="w-full"
                        onClick={() => handleEbookClick(ebook._id)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View eBook
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
              
              {/* Pagination for eBooks */}
              {ebooksPagination && ebooksPagination.totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setEbooksPage(prev => Math.max(prev - 1, 1))}
                      disabled={ebooksPage === 1}
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    {Array.from({ length: ebooksPagination.totalPages }, (_, i) => i + 1)
                      .filter(page => page >= Math.max(1, ebooksPage - 2) && page <= Math.min(ebooksPagination.totalPages, ebooksPage + 2))
                      .map(page => (
                        <Button
                          key={page}
                          variant={ebooksPage === page ? "default" : "outline"}
                          onClick={() => setEbooksPage(page)}
                          size="sm"
                        >
                          {page}
                        </Button>
                      ))}
                    
                    <Button
                      variant="outline"
                      onClick={() => setEbooksPage(prev => Math.min(prev + 1, ebooksPagination.totalPages))}
                      disabled={ebooksPage === ebooksPagination.totalPages}
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <Edit className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No eBooks published yet</h3>
              <p className="text-muted-foreground">This user hasn't published any eBooks yet.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfile;
