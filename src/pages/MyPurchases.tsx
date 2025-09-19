import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { ebookService } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Book, 
  Search, 
  Eye, 
  Calendar,
  User
} from 'lucide-react';
import { toast } from 'sonner';
import { imageUtils } from '@/utils/imageUtils';

const MyPurchases = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getMyPurchases } = useBlog();
  
  const [purchasedEbooks, setPurchasedEbooks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const ebooksPerPage = 9;
  
  useEffect(() => {
    const fetchPurchases = async () => {
      if (!user) {
        navigate('/login');
        return;
      }
      
      try {
        setIsLoading(true);
        const purchases = await getMyPurchases();
        console.log('My purchases:', purchases);
        setPurchasedEbooks(purchases || []);
      } catch (error) {
        console.error('Error fetching purchases:', error);
        toast.error('Failed to load your purchased eBooks');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPurchases();
  }, [user, getMyPurchases, navigate]);
  
  // Filter ebooks by search term
  const filteredEbooks = purchasedEbooks.filter(purchase => {
    const ebook = purchase.ebookId;
    return ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           ebook.authorName.toLowerCase().includes(searchTerm.toLowerCase());
  });
  
  // Pagination
  const totalPages = Math.ceil(filteredEbooks.length / ebooksPerPage);
  const paginatedEbooks = filteredEbooks.slice(
    (currentPage - 1) * ebooksPerPage,
    currentPage * ebooksPerPage
  );
  
  const handleViewEbook = async (ebookId: string) => {
    console.log('=== handleViewEbook called ===');
    console.log('ebookId:', ebookId);
    console.log('user:', user);
    
    if (!user) {
      toast.error('You must be logged in to view this eBook.');
      navigate('/login');
      return;
    }
    
    try {
      console.log('Calling ebookService.viewPDF...');
      // Get the PDF blob from the service
      const pdfBlob = await ebookService.viewPDF(ebookId);
      console.log('PDF blob received:', pdfBlob);
      
      // Create a blob URL
      const blobUrl = URL.createObjectURL(pdfBlob);
      console.log('Blob URL created:', blobUrl);
      
      // Open in new window
      window.open(blobUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
      
      // Clean up the blob URL after a delay
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 60000); // Clean up after 1 minute
      
    } catch (error) {
      console.error('Error viewing PDF:', error);
      toast.error('Failed to view eBook. Please try again.');
    }
  };
  
  const handleViewEbookDetails = (ebookId: string) => {
    navigate(`/ebooks/${ebookId}`);
  };
  
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card p-8 rounded-xl shadow-lg">
          <Book className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be logged in to view your purchased eBooks.
          </p>
          <Button className="btn-primary" onClick={() => navigate('/login')}>
            Log In
          </Button>
        </div>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your purchased eBooks...</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gradient">My Purchased eBooks</h1>
        <p className="text-muted-foreground">
          View and read your purchased eBooks. These are view-only and cannot be downloaded or shared.
        </p>
      </div>
      
      {/* Search and Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search your eBooks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Book className="h-4 w-4" />
            <span>{purchasedEbooks.length} eBook{purchasedEbooks.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
      
      {/* eBooks Grid */}
      {paginatedEbooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedEbooks.map((purchase) => {
            const ebook = purchase.ebookId;
            return (
              <Card key={purchase._id} className="group hover:shadow-lg transition-shadow">
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img 
                    src={imageUtils.getImageUrl(ebook.coverImage)} 
                    alt={ebook.title} 
                    className="rounded-t-lg object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = imageUtils.getPlaceholderUrl(300, 400, 'eBook Cover Not Found');
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-green-500">Purchased</Badge>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="secondary" className="bg-black/70 text-white">
                      {purchase.price} coins
                    </Badge>
                  </div>
                  <div className="absolute bottom-2 right-2">
                    <Badge variant="outline" className="bg-white/90 text-black text-xs">
                      {ebook.fileType?.toUpperCase() || 'PDF'}
                    </Badge>
                  </div>
                </div>
                
                <CardHeader className="pb-3">
                  <CardTitle className="line-clamp-2 text-lg">{ebook.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {ebook.authorName}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pb-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Purchased on {new Date(purchase.purchaseDate).toLocaleDateString()}</span>
                  </div>
                </CardContent>
                
                <CardFooter className="flex gap-2 pt-0">
                  <Button 
                    onClick={() => handleViewEbook(ebook._id)}
                    className="flex-1"
                    variant="default"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View eBook
                  </Button>
                  <Button 
                    onClick={() => handleViewEbookDetails(ebook._id)}
                    variant="outline"
                    size="sm"
                  >
                    Details
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <Book className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-medium mb-2">
            {searchTerm ? 'No eBooks found' : 'No purchased eBooks yet'}
          </h3>
          <p className="text-muted-foreground mb-6">
            {searchTerm 
              ? 'Try adjusting your search terms'
              : 'Your purchased eBooks will appear here after admin approval'
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => navigate('/ebooks')}>
              Browse eBooks
            </Button>
          )}
        </div>
      )}
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPurchases; 