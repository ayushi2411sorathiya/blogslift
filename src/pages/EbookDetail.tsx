
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { ebookService } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ArrowLeft, 
  Eye, 
  Download, 
  ShoppingCart, 
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { imageUtils } from '@/utils/imageUtils';
import { Skeleton } from '@/components/ui/skeleton';
import DynamicMetaTags from '@/components/DynamicMetaTags';
import { formatSimpleText } from '@/utils/textUtils';

const EbookDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getPurchaseStatus } = useBlog();
  
  const [ebook, setEbook] = useState<any>(null);
  const [purchaseStatus, setPurchaseStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchEbookDetails = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        // Fetch ebook details using the correct API endpoint
        const response = await fetch(`http://localhost:5000/api/ebooks/${id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        
        if (data.success) {
          setEbook(data.data);
          
          // Check purchase status if user is logged in
          if (user) {
            try {
              const status = await getPurchaseStatus(id);
              setPurchaseStatus(status);
            } catch (error) {
              console.error('Error fetching purchase status:', error);
            }
          }
        } else {
          toast.error('eBook not found');
          navigate('/ebooks');
        }
      } catch (error) {
        console.error('Error fetching ebook:', error);
        toast.error('Failed to load eBook');
        navigate('/ebooks');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEbookDetails();
  }, [id, user, getPurchaseStatus, navigate]);

  const handleBuyRequest = async () => {
    if (!user) {
      toast.error('Please log in to purchase this eBook');
      return;
    }

    if (!message.trim()) {
      toast.error('Please add a message for your purchase request');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`http://localhost:5000/api/ebooks/${id}/buy-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success('Purchase request submitted successfully!');
        setShowBuyForm(false);
        setMessage('');
      } else {
        // Handle specific error messages
        if (data.message.includes('Insufficient coins')) {
          toast.error(data.message);
        } else {
          toast.error(data.message || 'Failed to submit request');
        }
      }
    } catch (error) {
      console.error('Error submitting buy request:', error);
      toast.error('Failed to submit purchase request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewEbook = async () => {
    if (ebook?.id) {
      try {
        const pdfBlob = await ebookService.viewPDF(ebook.id);
        const blobUrl = URL.createObjectURL(pdfBlob);
        window.open(blobUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
        
        // Clean up the blob URL after a delay
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 60000);
      } catch (error) {
        console.error('Error viewing eBook:', error);
        toast.error('Failed to view eBook');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full mb-6" />
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-6" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!ebook) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">eBook not found</h1>
          <Button onClick={() => navigate('/ebooks')}>Back to eBooks</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <DynamicMetaTags
        title={ebook.title}
        description={ebook.description}
        image={imageUtils.getImageUrl(ebook.coverImage)}
        url={`${window.location.origin}/ebooks/${ebook.id}`}
      />
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate('/ebooks')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to eBooks
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Cover Image */}
            <div className="aspect-[3/4] relative rounded-lg overflow-hidden mb-6">
              <img 
                src={imageUtils.getImageUrl(ebook.coverImage)} 
                alt={ebook.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = imageUtils.getPlaceholderUrl(400, 600, 'eBook Cover Not Found');
                }}
              />
            </div>

            {/* Title and Description */}
            <h1 className="text-3xl font-bold mb-4">{ebook.title}</h1>
            <div 
              className="text-muted-foreground mb-6"
              dangerouslySetInnerHTML={{ __html: formatSimpleText(ebook.description) }}
            />

            {/* Author Info */}
            <div className="flex items-center space-x-4 mb-6">
              <Avatar className="h-12 w-12">
                <AvatarImage src={imageUtils.getImageUrl(ebook.authorImage)} alt={ebook.authorName} />
                <AvatarFallback>{ebook.authorName.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">By {ebook.authorName}</p>
                <p className="text-sm text-muted-foreground">Author</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Purchase Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>$ {ebook.price}</span>
                  <Badge 
                    className={ebook.status === 'approved' ? 'bg-green-500' : 'bg-yellow-500'}
                  >
                    {ebook.status === 'approved' ? 'Available' : 'Pending Approval'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {purchaseStatus?.hasPurchased ? (
                  <div className="text-center space-y-4">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                    <div>
                      <h3 className="font-medium text-green-600">Already Purchased</h3>
                      <p className="text-sm text-muted-foreground">
                        Purchased on {new Date(purchaseStatus.purchaseDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Button 
                      onClick={handleViewEbook}
                      className="w-full"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View eBook
                    </Button>
                  </div>
                ) : ebook.status === 'approved' ? (
                  <div className="space-y-4">
                    {showBuyForm ? (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="message">Message</Label>
                          <Textarea
                            id="message"
                            placeholder="Add a message for your purchase request..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={3}
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            onClick={handleBuyRequest}
                            disabled={isSubmitting}
                            className="flex-1"
                          >
                            {isSubmitting ? 'Submitting...' : 'Submit Request'}
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => setShowBuyForm(false)}
                            disabled={isSubmitting}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => setShowBuyForm(true)}
                        className="w-full"
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Request Purchase
                      </Button>
                    )}
                    <p className="text-xs text-muted-foreground text-center">
                      Your request will be reviewed by admin
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <Clock className="h-12 w-12 text-yellow-500 mx-auto" />
                    <div>
                      <h3 className="font-medium text-yellow-600">Pending Approval</h3>
                      <p className="text-sm text-muted-foreground">
                        This eBook is awaiting admin approval
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* eBook Details */}
            <Card>
              <CardHeader>
                <CardTitle>eBook Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Format:</span>
                  <span>PDF</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pages:</span>
                  <span>Variable</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Published:</span>
                  <span>{new Date(ebook.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EbookDetail;
