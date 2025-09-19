import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, User, ArrowLeft, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { searchService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';
import { formatSimpleText } from '@/utils/textUtils';
import { toast } from 'sonner';

interface SearchResult {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt: string;
  bio?: string;
  country?: string;
  city?: string;
}

const SearchResults: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const itemsPerPage = 10;

  useEffect(() => {
    if (query.trim().length >= 2) {
      performSearch(query, 1);
    }
  }, []);

  const performSearch = async (searchQuery: string, page: number = 1) => {
    if (searchQuery.trim().length < 2) {
      toast.error('Search query must be at least 2 characters long');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    
    try {
      const response = await searchService.searchUsers(searchQuery, page, itemsPerPage);
      setResults(response.data || []);
      setPagination(response.pagination);
      setCurrentPage(page);
      
      // Update URL
      setSearchParams({ q: searchQuery, page: page.toString() });
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search users');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      performSearch(query.trim(), 1);
    }
  };

  const handleUserClick = (userId: string) => {
    navigate(`/user/${userId}`);
  };

  const handlePageChange = (page: number) => {
    if (query.trim().length >= 2) {
      performSearch(query.trim(), page);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setSearchParams({});
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <h1 className="text-3xl font-bold mb-6">Search Users</h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search users by name or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-10"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearSearch}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
              >
                ×
              </Button>
            )}
          </div>
          <Button type="submit" className="mt-4" disabled={query.trim().length < 2}>
            Search
          </Button>
        </form>
      </div>

      {/* Search Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>Searching users...</span>
        </div>
      ) : hasSearched ? (
        <>
          {results.length > 0 ? (
            <>
              <div className="mb-6">
                <p className="text-muted-foreground">
                  Found {pagination?.totalItems || results.length} user(s) for "{query}"
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((user) => (
                  <Card 
                    key={user._id} 
                    className="hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                    onClick={() => handleUserClick(user._id)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage 
                            src={user.profileImage ? imageUtils.getImageUrl(user.profileImage) : undefined} 
                            alt={user.name} 
                          />
                          <AvatarFallback>
                            {user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{user.name}</CardTitle>
                          <CardDescription className="truncate">{user.email}</CardDescription>
                          {user.bio && (
                            <div 
                              className="mt-1 text-sm text-muted-foreground line-clamp-2"
                              dangerouslySetInnerHTML={{ __html: formatSimpleText(user.bio) }}
                            />
                          )}
                          {(user.country || user.city) && (
                            <p className="mt-1 text-xs text-muted-foreground truncate">{user.country}{user.city ? `, ${user.city}` : ''}</p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                        <Badge variant="secondary">
                          <User className="mr-1 h-3 w-3" />
                          View Profile
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter(page => page >= Math.max(1, currentPage - 2) && page <= Math.min(pagination.totalPages, currentPage + 2))
                      .map(page => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          onClick={() => handlePageChange(page)}
                          size="sm"
                        >
                          {page}
                        </Button>
                      ))}
                    
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === pagination.totalPages}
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
              <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No users found</h3>
              <p className="text-muted-foreground mb-6">
                No users found for "{query}". Try a different search term.
              </p>
              <Button onClick={handleClearSearch}>
                Clear Search
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-medium mb-2">Search for Users</h3>
          <p className="text-muted-foreground">
            Enter a name or email to search for users and view their content.
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
