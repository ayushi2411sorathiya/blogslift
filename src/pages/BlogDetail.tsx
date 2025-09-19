
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useBlog } from '@/context/BlogContext';
import { useAuth } from '@/context/AuthContext';
import { commentService } from '@/services/api'; // <-- Add this import
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { imageUtils } from '@/utils/imageUtils';
import { Textarea } from '@/components/ui/textarea';
import { formatSimpleText } from '@/utils/textUtils';
import { Heart, MessageCircle, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import BlogCard from '@/components/BlogCard';
import AdDisplay from '@/components/AdDisplay';
import AdSection from '@/components/AdSection';
import { toast } from 'sonner';
import DynamicMetaTags from '@/components/DynamicMetaTags';

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { getBlogById, getBlogsByCategory, categories, addComment, likeBlog, ads } = useBlog();
  const { user } = useAuth();
  
  const [commentText, setCommentText] = useState('');
  const [relatedBlogs, setRelatedBlogs] = useState<any[]>([]);
  const [blogData, setBlogData] = useState<any>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [comments, setComments] = useState<any[]>([]); // <-- Add this state
  
  useEffect(() => {
    window.scrollTo(0, 0);
    
    if (id) {
      const fetchedBlog = getBlogById(id);
      setBlogData(fetchedBlog);
      
      if (fetchedBlog) {
        // Get related blogs from the same category
        const related = getBlogsByCategory(fetchedBlog.categoryId)
          .filter(relatedBlog => relatedBlog.id !== fetchedBlog.id)
          .slice(0, 3);
        setRelatedBlogs(related);
      }
      // Fetch comments from backend
      fetchComments(id);
    }
  }, [id, getBlogById, getBlogsByCategory]);

  const fetchComments = async (blogId: string) => {
    try {
      const fetchedComments = await commentService.getComments(blogId);
      setComments(fetchedComments || []);
    } catch (error) {
      setComments([]);
    }
  };
  
  const nextImage = () => {
    if (blogData?.additionalImages?.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === blogData.additionalImages.length - 1 ? 0 : prev + 1
      );
    }
  };
  
  const prevImage = () => {
    if (blogData?.additionalImages?.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? blogData.additionalImages.length - 1 : prev - 1
      );
    }
  };
  
  if (!blogData) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Blog not found</h1>
        <p className="mb-6">The blog post you're looking for doesn't exist or has been removed.</p>
        <Link to="/">
          <Button className="btn-primary">Return to Home</Button>
        </Link>
      </div>
    );
  }
  
  const category = categories.find(c => c.id === blogData.categoryId);
  const contentAds = ads.filter(ad => ad.position === 'in-content' && ad.active);
  
  const handleComment = async () => {
    if (!user) {
      toast.error('Please log in to leave a comment');
      return;
    }
    
    if (!commentText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }
    
    try {
      await commentService.addComment(blogData.id, commentText);
      setCommentText('');
      fetchComments(blogData.id); // Refetch comments after adding
      toast.success('Comment added successfully!');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };
  
  const handleShare = async () => {
    if (!user) {
      toast.error('Please log in to share this blog');
      return;
    }
    const blogUrl = `${window.location.origin}/blog/${blogData.id}`;
    let shared = false;
    
    // Create share data with image and content
    const shareData = {
      title: blogData.title,
      text: blogData.description,
      url: blogUrl
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        shared = true;
      } catch (err) {
        shared = false;
      }
    } else {
      try {
        await navigator.clipboard.writeText(blogUrl);
        toast.success('Blog link copied to clipboard!');
        shared = true;
      } catch (err) {
        toast.error('Failed to copy link');
        shared = false;
      }
    }
    if (shared) {
      try {
        await import('@/services/api').then(api => api.coinService.logBlogShare(blogData.id, blogData.title));
        // toast.success('Blog shared successfully! You earned coins.');
      } catch (err) {
        toast.error('Blog shared, but failed to log share for coins.');
      }
    }
  };
  
  const handleLike = async () => {
    if (!user) {
      toast.error('Please log in to like this blog');
      return;
    }
    
    // Check if user already liked the blog
    if (blogData.likedBy && blogData.likedBy.includes(user.id)) {
      toast.info('You already liked this blog');
      return;
    }
    
    try {
      await likeBlog(blogData.id, user.id);
    } catch (error) {
      console.error('Error liking blog:', error);
      toast.error('Failed to like blog');
    }
  };
  {console.log("blogData.authorImage------",blogData)}

  return (
    <div className="container mx-auto px-4 py-8">
      <DynamicMetaTags
        title={blogData.title}
        description={blogData.description}
        image={imageUtils.getImageUrl(blogData.coverImage)}
        url={`${window.location.origin}/blog/${blogData.id}`}
        type="article"
      />
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content (80%) */}
        <div className="w-full lg:w-4/5">
          {/* Hero Section */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Link to="/" className="text-muted-foreground text-sm hover:text-primary">
                Home
              </Link>
              <span className="text-muted-foreground">/</span>
              {category && (
                <>
                  <span className="text-muted-foreground text-sm hover:text-primary">
                    {category.name}
                  </span>
                  <span className="text-muted-foreground">/</span>
                </>
              )}
              <span className="text-sm truncate">{blogData.title}</span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{blogData.title}</h1>
            
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Avatar>
                <AvatarImage
                        src={blogData.authorImage ? imageUtils.getImageUrl(blogData.authorImage) : imageUtils.getPlaceholderUrl(32, 32, user.name.charAt(0))} 
                        />
                        {/* <AvatarImage  src={imageUtils.getImageUrl(blogData.authorImage)} /> */}
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {blogData.authorName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{blogData.authorName}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(blogData.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button 
                  onClick={handleLike}
                  className="flex items-center text-muted-foreground hover:text-red-500 transition-colors"
                >
                  <Heart size={20} className="mr-1" />
                  {blogData.likes}
                </button>
                
                <button 
                  onClick={handleShare}
                  className="flex items-center text-muted-foreground hover:text-primary transition-colors"
                >
                  <Share2 size={20} className="mr-1" />
                  Share
                </button>
              </div>
            </div>
            
            <div className="w-full h-[400px] rounded-xl overflow-hidden mb-8">
              <img 
                src={imageUtils.getImageUrl(blogData.coverImage)}
                alt={blogData.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = imageUtils.getPlaceholderUrl(800, 400, 'Blog Cover Not Found');
                }}
              />
            </div>
            
            {/* Additional Images Slider */}
            {blogData.additionalImages && blogData.additionalImages.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4">Gallery</h3>
                <div className="relative w-full h-[300px] rounded-xl overflow-hidden">
                  <img 
                    src={imageUtils.getImageUrl(blogData.additionalImages[currentImageIndex])}
                    alt={`${blogData.title} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = imageUtils.getPlaceholderUrl(800, 300, 'Image Not Found');
                    }}
                  />
                  
                  {/* Navigation Arrows */}
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                  >
                    <ChevronRight size={24} />
                  </button>
                  
                  {/* Image Counter */}
                  <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {blogData.additionalImages.length}
                  </div>
                  
                  {/* Thumbnail Dots */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {blogData.additionalImages.map((_: any, index: number) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition-colors ${
                          index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Blog Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
            <div dangerouslySetInnerHTML={{ __html: blogData.content }} />
          </div>
          
          {/* Comments Section */}
          <div className="border-t border-border pt-8 mb-16">
            <h3 className="text-2xl font-bold mb-6 flex items-center">
              <MessageCircle className="mr-2" />
              Comments ({comments.length || 0})
            </h3>
            
            {user ? (
              <div className="mb-8">
                <Textarea
                  placeholder="Write your comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  className="mb-4"
                />
                <Button onClick={handleComment} className="btn-primary">
                  Post Comment
                </Button>
              </div>
            ) : (
              <div className="bg-muted p-4 rounded-lg mb-8 text-center">
                <p className="mb-2">Sign in to leave a comment</p>
                <Link to="/login">
                  <Button variant="outline">Sign In</Button>
                </Link>
              </div>
            )}
            
            <div className="space-y-6">
              {comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                comments.map((comment: any) => (
                  <div key={comment.id || comment._id} className="bg-card p-4 rounded-lg animate-fade-in">
                    <div className="flex items-start space-x-3 mb-3">
                      <Avatar>
                        <AvatarImage 
                          src={comment.userImage ? imageUtils.getImageUrl(comment.userImage) : imageUtils.getPlaceholderUrl(32, 32, comment.userName.charAt(0))} 
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {comment.userName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{comment.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <div dangerouslySetInnerHTML={{ __html: formatSimpleText(comment.content) }} />
                  </div>
                ))
              )}
            </div>
          </div>
          
          {/* Related Articles */}
          <div>
            <h3 className="text-2xl font-bold mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBlogs.map(blog => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          </div>
        </div>
        
        {/* Sidebar (20%) */}
        <div className="w-full lg:w-1/5 space-y-6">
          {/* Author Profile */}
          {/* <div className="bg-card rounded-lg p-6 text-center">
            <Avatar className="mx-auto w-20 h-20">
              <AvatarImage 
                src={blogData.authorImage ? imageUtils.getImageUrl(blogData.authorImage) : imageUtils.getPlaceholderUrl(80, 80, blogData.authorName.charAt(0))} 
              />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {blogData.authorName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h3 className="font-bold mt-4 mb-1">{blogData.authorName}</h3>
            <p className="text-sm text-muted-foreground mb-4">Author</p>
            <Button variant="outline" className="w-full">Follow</Button>
          </div> */}
          
          {/* Ads */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Sponsored</h4>
            {contentAds.map(ad => (
              <AdDisplay key={ad.id} ad={ad} />
            ))}
          </div>

            <div className="lg:col-span-1">
          <AdSection position="blog-detail" className="sticky top-4" />
        </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
