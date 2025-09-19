import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBlog } from '@/context/BlogContext';
import { useAuth } from '@/context/AuthContext';
import BlogCard from '@/components/BlogCard';
import CategoryFilter from '@/components/CategoryFilter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Loader2, BookOpen, Plus } from 'lucide-react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import AdSection from '@/components/AdSection';

const Blogs = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    blogs, 
    filteredBlogs, 
    categories, 
    isLoading, 
    isLoadingMore,
    hasMore,
    activeCategory,
    filterBlogsByCategory,
    loadMoreBlogs,
    getCategoriesWithCounts
  } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'trending'>('latest');

  // Use infinite scroll hook
  useInfiniteScroll({
    onLoadMore: loadMoreBlogs,
    hasMore,
    isLoading: isLoadingMore,
    threshold: 200
  });

  // Filter blogs by search term
  const searchFilteredBlogs = filteredBlogs.filter(blog =>
    blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.authorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort blogs
  const sortedBlogs = [...searchFilteredBlogs].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'popular':
        return b.views - a.views;
      case 'trending':
        return b.likes - a.likes;
      default:
        return 0;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gradient mb-2">All Stories</h1>
          <p className="text-muted-foreground">
            Discover amazing stories from our community of writers
          </p>
        </div>
        
        {user && (
          <Button onClick={() => navigate('/create-blog')} className="btn-primary">
            <Plus className="mr-2 h-4 w-4" />
            Write Story
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search stories by title, content, or author..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant={sortBy === 'latest' ? "default" : "outline"}
                onClick={() => setSortBy('latest')}
                size="sm"
              >
                Latest
              </Button>
              <Button
                variant={sortBy === 'popular' ? "default" : "outline"}
                onClick={() => setSortBy('popular')}
                size="sm"
              >
                Popular
              </Button>
              <Button
                variant={sortBy === 'trending' ? "default" : "outline"}
                onClick={() => setSortBy('trending')}
                size="sm"
              >
                Trending
              </Button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex space-x-2 overflow-x-auto pb-2">
              <Button
                variant={activeCategory === null ? "default" : "outline"}
                onClick={() => filterBlogsByCategory(null)}
                className="whitespace-nowrap"
              >
                All
              </Button>
              {getCategoriesWithCounts()
                .filter(category => category.blogCount > 0)
                .map(category => (
                <Button
                  key={category.id}
                  variant={activeCategory === category.id ? "default" : "outline"}
                  onClick={() => filterBlogsByCategory(category.id)}
                  className="whitespace-nowrap flex items-center"
                >
                  {category.name}
                  <span className="ml-2 bg-muted text-xs rounded-full px-2 py-0.5">
                    {category.blogCount}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-muted-foreground">
              Showing {sortedBlogs.length} of {blogs.length} stories
              {activeCategory && ` in ${categories.find(c => c.id === activeCategory)?.name}`}
              {searchTerm && ` matching "${searchTerm}"`}
            </p>
          </div>

          {/* Blog Grid */}
          {sortedBlogs.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-2xl font-semibold mb-2">No stories found</h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm 
                  ? `No stories found matching "${searchTerm}". Try a different search term.`
                  : activeCategory 
                    ? "No stories found in this category. Try a different category."
                    : "No stories available yet."
                }
              </p>
              
              {user && (
                <Button onClick={() => navigate('/create-blog')} className="btn-primary">
                  Write Your First Story
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sortedBlogs.map(blog => (
                  <BlogCard key={blog.id} blog={blog} />
                ))}
              </div>
              
              {/* Load More Indicator */}
              {hasMore && (
                <div className="text-center mt-8">
                  {isLoadingMore ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Loading more stories...</span>
                    </div>
                  ) : (
                    <Button 
                      variant="outline" 
                      onClick={loadMoreBlogs}
                      className="hidden md:inline-flex"
                    >
                      Load More Stories
                    </Button>
                  )}
                </div>
              )}
              
              {/* End of Results */}
              {!hasMore && sortedBlogs.length > 0 && (
                <div className="text-center mt-8 py-4 border-t">
                  <p className="text-muted-foreground">
                    You've reached the end of all stories
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 space-y-6">
            {/* Quick Stats */}
            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Stories</span>
                  <span className="font-medium">{blogs.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Categories</span>
                  <span className="font-medium">{categories.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Showing</span>
                  <span className="font-medium">{sortedBlogs.length}</span>
                </div>
              </div>
            </div>

            {/* Ads */}
            <AdSection position="sidebar" maxAds={3} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blogs; 