
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Book, Search, Plus } from 'lucide-react';
import { toast } from 'sonner';
import AdSection from '@/components/AdSection';
import { imageUtils } from '@/utils/imageUtils';

const Ebooks = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { categories, ebooks, getCategoriesWithEbookCounts, submitBuyRequest } = useBlog();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBuyDialog, setShowBuyDialog] = useState(false);
  const [selectedEbook, setSelectedEbook] = useState<any>(null);
  const [buyerMessage, setBuyerMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const ebooksPerPage = 9;
  
  // Filter ebooks by search term and category
  const filteredEbooks = ebooks
    .filter(ebook => ebook.status === 'approved')
    .filter(ebook => {
      const matchesSearch = searchTerm 
        ? ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) 
        : true;
      
      const matchesCategory = selectedCategoryId 
        ? ebook.categoryId === selectedCategoryId 
        : true;
      
      return matchesSearch && matchesCategory;
    });
  
  // Pagination
  const totalPages = Math.ceil(filteredEbooks.length / ebooksPerPage);
  const paginatedEbooks = filteredEbooks.slice(
    (currentPage - 1) * ebooksPerPage,
    currentPage * ebooksPerPage
  );
  
  const handleBuyClick = (ebook: any) => {
    setSelectedEbook(ebook);
    setShowBuyDialog(true);
  };
  
  const handleSubmitBuyRequest = async () => {
    if (!user) {
      toast.error('Please login to buy eBooks');
      setShowBuyDialog(false);
      navigate('/login');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await submitBuyRequest(selectedEbook.id, buyerMessage);
      setShowBuyDialog(false);
      setBuyerMessage('');
    } catch (error) {
      console.error('Buy request error:', error);
      // Check if it's a coin-related error
      if (error.response?.data?.message?.includes('Insufficient coins')) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to submit buy request');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-gradient">eBook Library</h1>
        
        <Button onClick={() => navigate('/create-ebook')} className="btn-primary">
          <Plus className="mr-2 h-4 w-4" /> Create eBook
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search ebooks by title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex space-x-2 overflow-x-auto pb-2">
              <Button
                variant={selectedCategoryId === null ? "default" : "outline"}
                onClick={() => setSelectedCategoryId(null)}
                className="whitespace-nowrap"
              >
                All
              </Button>
              {getCategoriesWithEbookCounts()
                .filter(category => category.ebookCount > 0)
                .map(category => (
                <Button
                  key={category.id}
                  variant={selectedCategoryId === category.id ? "default" : "outline"}
                  onClick={() => setSelectedCategoryId(category.id)}
                  className="whitespace-nowrap flex items-center"
                >
                  {category.name}
                  <span className="ml-2 bg-muted text-xs rounded-full px-2 py-0.5">
                    {category.ebookCount}
                  </span>
                </Button>
              ))}
            </div>
          </div>
          
          {/* eBooks Grid */}
          {paginatedEbooks.length === 0 ? (
            <div className="text-center py-16">
              <Book className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No eBooks Found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your search or filter criteria</p>
              
              {user && (
                <Button onClick={() => navigate('/create-ebook')} className="btn-primary">
                  Create an eBook
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedEbooks.map(ebook => (
                <div key={ebook.id} className="bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in">
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={imageUtils.getImageUrl(ebook.coverImage)} 
                      alt={ebook.title} 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = imageUtils.getPlaceholderUrl(400, 300, 'eBook Cover Not Found');
                      }}
                    />
                  </div>
                  
                  <div className="p-5">
                    <h3 className="text-xl font-bold mb-2 line-clamp-2">{ebook.title}</h3>
                    
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarImage src={imageUtils.getImageUrl(ebook.authorImage || '')} />
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {ebook.authorName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{ebook.authorName}</span>
                      </div>
                      
                      <span className="font-bold text-primary">${ebook.price.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline"
                        onClick={() => navigate(`/ebook/${ebook.id}`)}
                        className="flex-1"
                      >
                        View Details
                      </Button>
                      <Button 
                        onClick={() => handleBuyClick(ebook)} 
                        className="flex-1 btn-primary"
                      >
                        Buy Now
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-10">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  size="sm"
                >
                  Previous
                </Button>
                
                {/* First page */}
                {currentPage > 3 && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(1)}
                      size="sm"
                    >
                      1
                    </Button>
                    {currentPage > 4 && (
                      <span className="px-2 text-muted-foreground">...</span>
                    )}
                  </>
                )}
                
                {/* Page numbers around current page */}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => page >= Math.max(1, currentPage - 2) && page <= Math.min(totalPages, currentPage + 2))
                  .map(page => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      onClick={() => setCurrentPage(page)}
                      size="sm"
                    >
                      {page}
                    </Button>
                  ))}
                
                {/* Last page */}
                {currentPage < totalPages - 2 && (
                  <>
                    {currentPage < totalPages - 3 && (
                      <span className="px-2 text-muted-foreground">...</span>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(totalPages)}
                      size="sm"
                    >
                      {totalPages}
                    </Button>
                  </>
                )}
                
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  size="sm"
                >
                  Next
                </Button>
              </div>
              
              {/* Page info */}
              <div className="text-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages} • Showing {((currentPage - 1) * ebooksPerPage) + 1} - {Math.min(currentPage * ebooksPerPage, filteredEbooks.length)} of {filteredEbooks.length} eBooks
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar with Ads */}
        <div className="lg:col-span-1">
          <AdSection position="sidebar" maxAds={3} className="sticky top-4" />
        </div>
      </div>
      
      {/* Buy Dialog */}
      <Dialog open={showBuyDialog} onOpenChange={setShowBuyDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Purchase eBook</DialogTitle>
            <DialogDescription>
              Submit your request to purchase this eBook. The author will contact you directly to arrange payment.
            </DialogDescription>
          </DialogHeader>
          
          {selectedEbook && (
            <div className="py-4">
              <div className="flex items-center space-x-4 mb-4">
                <img 
                  src={imageUtils.getImageUrl(selectedEbook.coverImage)} 
                  alt={selectedEbook.title} 
                  className="h-16 w-16 object-cover rounded-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = imageUtils.getPlaceholderUrl(64, 64, 'eBook Cover Not Found');
                  }}
                />
                <div>
                  <h3 className="font-semibold">{selectedEbook.title}</h3>
                  <p className="text-primary font-medium">${selectedEbook.price.toFixed(2)}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Add a message to the author
                  </label>
                  <Textarea
                    value={buyerMessage}
                    onChange={(e) => setBuyerMessage(e.target.value)}
                    placeholder="Any special requests or questions..."
                    rows={4}
                  />
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBuyDialog(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitBuyRequest} 
              className="btn-primary" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Ebooks;
