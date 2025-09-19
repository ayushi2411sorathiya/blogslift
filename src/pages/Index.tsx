
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBlog } from '@/context/BlogContext';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import BlogCard from '@/components/BlogCard';
import CategoryFilter from '@/components/CategoryFilter';
import FeaturedSlider from '@/components/FeaturedSlider';
import FeaturedCategories from '@/components/FeaturedCategories';
import CommunityStats from '@/components/CommunityStats';
import QuizSection from '@/components/QuizSection';
import FestivalThemeBanner from '@/components/FestivalThemeBanner';
import AdSection from '@/components/AdSection';
import UserDashboard from '@/components/UserDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, BookOpen, Users, TrendingUp, Loader2, Search } from 'lucide-react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { 
    blogs, 
    featuredBlogs, 
    categories, 
    isLoading, 
    isLoadingMore,
    hasMore,
    activeCategory,
    filterBlogsByCategory,
    loadMoreBlogs,
    getCategoriesWithCounts
  } = useBlog();

  // Use all blogs for home page display (not filtered by category)
  const displayBlogs = blogs.filter(blog => blog.status !== 'archived');

  // Match /blogs page controls
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'trending'>('latest');
  const searchFilteredBlogs = displayBlogs.filter(blog =>
    blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.authorName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const sortedBlogs = [...searchFilteredBlogs].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'popular':
        return (b.views || 0) - (a.views || 0);
      case 'trending':
        return (b.likes || 0) - (a.likes || 0);
      default:
        return 0;
    }
  });

  // Debug logging
  console.log('Index page - blogs:', blogs);
  console.log('Index page - displayBlogs:', displayBlogs);
  console.log('Index page - featuredBlogs:', featuredBlogs);
  console.log('Index page - isLoading:', isLoading);

  // Use infinite scroll hook
  useInfiniteScroll({
    onLoadMore: loadMoreBlogs,
    hasMore,
    isLoading: isLoadingMore,
    threshold: 200
  });

  // Reset pagination when category changes
  useEffect(() => {
    if (activeCategory !== null) {
      // Category filtering is handled by the CategoryFilter component
      // which calls filterBlogsByCategory and resets pagination
    }
  }, [activeCategory]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Dynamic content based on settings
  const siteTitle = settings?.site?.title || 'BlogHub';
  const siteDescription = settings?.site?.description || 'Join our vibrant community of writers and readers. Share your thoughts, discover new perspectives, and connect with like-minded individuals.';
  const showLatestBlogs = settings?.appearance?.showLatestBlogs !== false; // Default to true
  const showPopularBlogs = settings?.appearance?.showPopularBlogs !== false; // Default to true
  const enableComments = settings?.appearance?.enableComments !== false; // Default to true

  return (
    <div className="min-h-screen">
      {/* 1. HERO SECTION - First and most prominent */}
      <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-background overflow-hidden">
        {/* 3D Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent"></div>
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-center">
            {/* Hero Content */}
            <div className="lg:col-span-3">
              <div className="max-w-3xl">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight hover:scale-105 transition-transform duration-500 transform-gpu">
                  Discover Amazing
                  <span className="text-gradient block hover:animate-pulse">Stories & Ideas</span>
                </h1>
                
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  {siteDescription}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  {user ? (
                    <>
                      <Button 
                        onClick={() => navigate('/create-blog')} 
                        size="lg" 
                        className="btn-primary group hover:shadow-2xl hover:scale-105 transition-all duration-300 transform-gpu"
                      >
                        Start Writing
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                      <Button 
                        onClick={() => navigate('/ebooks')} 
                        variant="outline" 
                        size="lg"
                        className="hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu"
                      >
                        <BookOpen className="mr-2 h-4 w-4" />
                        Browse eBooks
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        onClick={() => navigate('/register')} 
                        size="lg" 
                        className="btn-primary group hover:shadow-2xl hover:scale-105 transition-all duration-300 transform-gpu"
                      >
                        Join Community
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                      <Button 
                        onClick={() => navigate('/login')} 
                        variant="outline" 
                        size="lg"
                        className="hover:shadow-lg hover:scale-105 transition-all duration-300 transform-gpu"
                      >
                        Sign In
                      </Button>
                    </>
                  )}
                </div>
                
                {/* Stats */}
                <div className="flex flex-wrap gap-8 mt-12">
                  <div className="flex items-center gap-2 group hover:scale-105 transition-transform duration-300 transform-gpu">
                    <div className="p-2 rounded-full bg-primary/10 group-hover:shadow-lg group-hover:bg-primary/20 transition-all duration-300">
                      <BookOpen className="h-5 w-5 text-primary group-hover:animate-pulse" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">{blogs.length}+</div>
                      <div className="text-sm text-muted-foreground">Stories</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 group hover:scale-105 transition-transform duration-300 transform-gpu">
                    <div className="p-2 rounded-full bg-primary/10 group-hover:shadow-lg group-hover:bg-primary/20 transition-all duration-300">
                      <Users className="h-5 w-5 text-primary group-hover:animate-pulse" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">1K+</div>
                      <div className="text-sm text-muted-foreground">Writers</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 group hover:scale-105 transition-transform duration-300 transform-gpu">
                    <div className="p-2 rounded-full bg-primary/10 group-hover:shadow-lg group-hover:bg-primary/20 transition-all duration-300">
                      <TrendingUp className="h-5 w-5 text-primary group-hover:animate-pulse" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">{categories.length}+</div>
                      <div className="text-sm text-muted-foreground">Categories</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Homepage Ads */}
            <div className="lg:col-span-1">
              <AdSection position="homepage" maxAds={2} className="sticky top-4" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. FESTIVAL THEME BANNER - If active */}
      <FestivalThemeBanner />

      {/* 3. USER DASHBOARD - For logged-in users */}
      {user && (
        <section className="py-8 bg-muted/30">
          <div className="container mx-auto px-4">
            <UserDashboard />
          </div>
        </section>
      )}

      {/* 4. FEATURED CATEGORIES - Explore different topics */}
      {/* <FeaturedCategories /> */}

      {/* 5. FEATURED BLOGS SECTION - Highlighted content */}
      {featuredBlogs.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Stories</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Discover our most popular and trending stories from the community
              </p>
            </div>
            
            <FeaturedSlider blogs={featuredBlogs} />
          </div>
        </section>
      )}

      {/* 6. COMMUNITY STATS - Show community growth */}
      {/* <CommunityStats /> */}

      {/* 7. QUIZ SECTION - Interactive engagement */}
      <QuizSection />

      {/* 8. LATEST BLOGS SECTION - Main content listing (LAST) */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-gradient mb-2">All Stories</h2>
                <p className="text-muted-foreground">Discover amazing stories from our community of writers</p>
              </div>
            </div>

            {/* Search and Sort Bar */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search stories by title, content, or author..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex space-x-2">
                <Button variant={sortBy === 'latest' ? 'default' : 'outline'} onClick={() => setSortBy('latest')} size="sm">Latest</Button>
                <Button variant={sortBy === 'popular' ? 'default' : 'outline'} onClick={() => setSortBy('popular')} size="sm">Popular</Button>
                <Button variant={sortBy === 'trending' ? 'default' : 'outline'} onClick={() => setSortBy('trending')} size="sm">Trending</Button>
              </div>
            </div>

            {/* Category Filter (mirror /blogs) */}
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
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3">
                {/* Blog Grid */}
                {sortedBlogs.length === 0 ? (
                  <div className="text-center py-16">
                    <BookOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">No stories found</h3>
                    <p className="text-muted-foreground mb-6">
                      {activeCategory 
                        ? "No stories found in this category. Try a different category." 
                        : blogs.length === 0 && !searchTerm
                          ? "No stories have been published yet. Be the first to share your story!"
                          : searchTerm
                            ? `No stories found matching "${searchTerm}". Try a different search term.`
                            : "No stories match your current filter. Try adjusting your search."
                      }
                    </p>
                    
                    {user && (
                      <Button onClick={() => navigate('/create-blog')} className="btn-primary">
                        Write Your First Story
                      </Button>
                    )}
                    
                    {!user && (
                      <div className="space-y-2">
                        <Button onClick={() => navigate('/register')} className="btn-primary mr-2">
                          Join Community
                        </Button>
                        <Button onClick={() => navigate('/login')} variant="outline">
                          Sign In
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Blog grid aligned to /blogs layout */}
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
                    
                    <div className="text-center mt-12">
                      <Button variant="outline" asChild className="md:hidden">
                        <Link to="/blogs">
                          View All Stories
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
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
        </section>

    </div>
  );
};

export default Index;
