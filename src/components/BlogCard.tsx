
import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import { Blog, useBlog } from '@/context/BlogContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { imageUtils } from '@/utils/imageUtils';

interface BlogCardProps {
  blog: Blog;
}

const BlogCard: React.FC<BlogCardProps> = ({ blog }) => {
  const { user } = useAuth();
  const { likeBlog } = useBlog();
  console.log("blog",blog)
  
  const { id, title, description, coverImage, authorName, authorImage, createdAt, likes, comments, likedBy, categoryId } = blog;
  
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  
  const truncateDescription = (text: string, maxLength: number = 120) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };
  
  const handleShare = async () => {
    if (!user) {
      toast.error('Please log in to share this blog');
      return;
    }
    const blogUrl = `${window.location.origin}/blog/${id}`;
    let shared = false;
    
    // Create share data with image and content
    const shareData = {
      title: title,
      text: description,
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
        await import('@/services/api').then(api => api.coinService.logBlogShare(id, title));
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
    if (likedBy && likedBy.includes(user.id)) {
      toast.info('You already liked this blog');
      return;
    }
    
    try {
      await likeBlog(id, user.id);
    } catch (error) {
      console.error('Error liking blog:', error);
      toast.error('Failed to like blog');
    }
  };
  
  return (
    <div className="blog-card rounded-xl overflow-hidden flex flex-col animate-fade-in group relative bg-card border border-border/50 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:rotate-1 transform-gpu">
      {/* 3D Depth Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* Cover Image */}
      <Link to={`/blog/${id}`} className="block overflow-hidden relative h-48 rounded-t-xl">
        <img 
          src={imageUtils.getImageUrl(coverImage)} 
          alt={title} 
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = imageUtils.getPlaceholderUrl(400, 200, 'Image Not Found');
          }}
        />
        {/* 3D Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </Link>
      
      {/* Content */}
      <div className="p-5 flex flex-col flex-grow relative z-10">
        <div className="flex-grow">
          <Link to={`/blog/${id}`}>
            <h3 className="text-xl font-bold leading-snug hover:text-primary transition-all duration-300 line-clamp-2 mb-2 group-hover:scale-105 transform-gpu">
              {title}
            </h3>
          </Link>
          
          <p className="text-muted-foreground line-clamp-3 mb-4 group-hover:text-foreground/80 transition-colors duration-300">
            {truncateDescription(description)}
          </p>
        </div>
        
        {/* Author & Date */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center space-x-2 group-hover:scale-105 transition-transform duration-300">
            <Avatar className="w-8 h-8 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all duration-300">
              <AvatarImage src={imageUtils.getImageUrl(authorImage)} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {authorName?.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium leading-none group-hover:text-primary transition-colors duration-300">{authorName}</p>
              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
          </div>
        </div>
        
        {/* Interactions */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50 group-hover:border-primary/20 transition-colors duration-300">
          <button 
            onClick={handleLike}
            className={`flex items-center text-muted-foreground text-sm hover:text-red-500 transition-all duration-300 hover:scale-110 transform-gpu ${user && likedBy?.includes(user.id) ? 'text-red-500' : ''}`}
          >
            <Heart size={16} className="mr-1 group-hover:animate-pulse" />
            {likes}
          </button>
          
          <Link to={`/blog/${id}`} className="flex items-center text-muted-foreground text-sm hover:text-primary transition-all duration-300 hover:scale-110 transform-gpu">
            <MessageCircle size={16} className="mr-1" />
            {typeof blog.commentCount === 'number' ? blog.commentCount : (comments?.length || 0)}
          </Link>
          
          <button 
            onClick={handleShare}
            className="flex items-center text-muted-foreground text-sm hover:text-primary transition-all duration-300 hover:scale-110 transform-gpu"
          >
            <Share2 size={16} className="mr-1" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;
