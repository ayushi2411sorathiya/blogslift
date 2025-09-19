
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Blog } from '@/context/BlogContext';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { imageUtils } from '@/utils/imageUtils';

interface FeaturedSliderProps {
  blogs: Blog[];
}

const FeaturedSlider: React.FC<FeaturedSliderProps> = ({ blogs }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % blogs.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [blogs.length]);
  
  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % blogs.length);
  };
  
  const goToPrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + blogs.length) % blogs.length);
  };
  
  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };
  
  if (!blogs || blogs.length === 0) {
    return null;
  }
  
  return (
    <div className="relative w-full h-[500px] overflow-hidden rounded-xl">
      {/* Slides */}
      {blogs.map((blog, index) => (
        <div
          key={blog.id}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"></div>
          
          {/* Background Image */}
          <img 
            // src={blog.coverImage} 
            src={imageUtils.getImageUrl(blog.coverImage)}
            alt={blog.title} 
            className="w-full h-full object-cover" 
          />
          
          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
            <div className="container mx-auto max-w-5xl">
              <Link to={`/blog/${blog.id}`}>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                  {blog.title}
                </h2>
              </Link>
              
              <p className="text-gray-200 mb-6 max-w-2xl line-clamp-2">
                {blog.description}
              </p>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={blog.authorImage} />
                    <AvatarFallback className="bg-primary">
                      {blog.authorName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <p className="text-white font-medium">{blog.authorName}</p>
                    <p className="text-gray-300 text-sm">
                      {new Date(blog.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                
                <Link to={`/blog/${blog.id}`}>
                  <Button className="btn-primary bg-blog-accent text-blog-dark border-none">
                    Read Article
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {/* Navigation Buttons */}
      <button
        onClick={goToPrev}
        className="absolute top-1/2 left-4 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 transform -translate-y-1/2 transition-colors"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={goToNext}
        className="absolute top-1/2 right-4 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 transform -translate-y-1/2 transition-colors"
      >
        <ChevronRight size={24} />
      </button>
      
      {/* Indicators */}
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center space-x-2">
        {blogs.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentIndex ? 'bg-blog-accent' : 'bg-white/50 hover:bg-white/75'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default FeaturedSlider;
