
import React, { useState, useEffect } from 'react';
import { useBlog } from '@/context/BlogContext';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Check, 
  X, 
  Trash2, 
  Eye, 
  ExternalLink,
  Download,
  Users,
  Bell,
  Info
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ebookService } from '@/services/api';
import type { Ebook } from '@/context/BlogContext';
import { imageUtils } from '@/utils/imageUtils';

const ITEMS_PER_PAGE = 5;

const AdminEbooks = () => {
  const { ebooks, categories, refreshData, approveBuyRequest, rejectBuyRequest } = useBlog();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ebookToDelete, setEbookToDelete] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [buyRequestsDialog, setBuyRequestsDialog] = useState<{ open: boolean; ebookId: string | null; requests: any[] }>({
    open: false,
    ebookId: null,
    requests: []
  });
  const [ebookDetailsDialog, setEbookDetailsDialog] = useState<{ open: boolean; ebook: Ebook | null }>({
    open: false,
    ebook: null
  });
  
  useEffect(() => {
    // Refresh data when component mounts
    refreshData();
  }, []);
  
  // Filter ebooks based on search, category, and status
  const filteredEbooks = ebooks.filter((ebook) => {
    const matchesSearch = ebook.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' ? true : ebook.categoryId === selectedCategory;
    const matchesStatus = statusFilter === 'all' ? true : ebook.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });
  
  // Pagination
  const totalPages = Math.ceil(filteredEbooks.length / ITEMS_PER_PAGE);
  const paginatedEbooks = filteredEbooks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE, 
    currentPage * ITEMS_PER_PAGE
  );
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };
  
  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setCurrentPage(1); // Reset to first page on filter change
  };
  
  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1); // Reset to first page on filter change
  };
  
  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setStatusFilter('all');
    setCurrentPage(1);
  };
  
  const handleApprove = async (ebookId: string) => {
    setIsProcessing(true);
    try {
      await ebookService.approve(ebookId);
      toast.success('eBook approved successfully');
      await refreshData();
    } catch (error) {
      console.error('Error approving ebook:', error);
      toast.error('Failed to approve eBook');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleReject = async (ebookId: string) => {
    setIsProcessing(true);
    try {
      await ebookService.reject(ebookId);
      toast.success('eBook rejected');
      await refreshData();
    } catch (error) {
      console.error('Error rejecting ebook:', error);
      toast.error('Failed to reject eBook');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const confirmDelete = (ebookId: string) => {
    setEbookToDelete(ebookId);
  };
  
  const handleDelete = async () => {
    if (!ebookToDelete) return;
    
    setIsProcessing(true);
    try {
      await ebookService.delete(ebookToDelete);
      toast.success('eBook deleted successfully');
      setEbookToDelete(null);
      await refreshData();
    } catch (error) {
      console.error('Error deleting ebook:', error);
      toast.error('Failed to delete eBook');
    } finally {
      setIsProcessing(false);
    }
  };

  const viewBuyRequests = async (ebookId: string) => {
    try {
      const requests = await ebookService.getBuyRequests(ebookId);
      setBuyRequestsDialog({
        open: true,
        ebookId,
        requests
      });
    } catch (error) {
      console.error('Error fetching buy requests:', error);
      toast.error('Failed to fetch buy requests');
    }
  };

  const handleApproveBuyRequest = async (requestId: string) => {
    try {
      await approveBuyRequest(requestId);
      // Refresh buy requests
      if (buyRequestsDialog.ebookId) {
        const requests = await ebookService.getBuyRequests(buyRequestsDialog.ebookId);
        setBuyRequestsDialog(prev => ({ ...prev, requests }));
      }
    } catch (error) {
      console.error('Error approving buy request:', error);
    }
  };

  const handleRejectBuyRequest = async (requestId: string) => {
    try {
      await rejectBuyRequest(requestId);
      // Refresh buy requests
      if (buyRequestsDialog.ebookId) {
        const requests = await ebookService.getBuyRequests(buyRequestsDialog.ebookId);
        setBuyRequestsDialog(prev => ({ ...prev, requests }));
      }
    } catch (error) {
      console.error('Error rejecting buy request:', error);
    }
  };

  const handleDownloadPDF = async (ebook: Ebook) => {
    try {
      // Create a proper filename with correct extension
      const fileExtension = ebook.fileType || 'pdf';
      const filename = `${ebook.title.replace(/[^a-zA-Z0-9]/g, '_')}.${fileExtension}`;
      
      // Use the API endpoint to serve the document
      const response = await fetch(`http://localhost:5000/api/ebooks/${ebook.id}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch document');
      }
      
      // Get the blob
      const blob = await response.blob();
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
      toast.success(`${fileExtension.toUpperCase()} downloaded successfully`);
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Failed to download document');
    }
  };

  const handleViewPDF = async (ebook: Ebook) => {
    try {
      const response = await fetch(`http://localhost:5000/api/ebooks/${ebook.id}/view`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Failed to open document');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (error) {
      console.error('Error opening document:', error);
      toast.error('Failed to open document');
    }
  };

  const handleViewDetails = (ebook: Ebook) => {
    console.log('eBook details:', ebook);
    console.log('Cover image:', ebook.coverImage);
    console.log('Cover image URL:', imageUtils.getImageUrl(ebook.coverImage));
    setEbookDetailsDialog({
      open: true,
      ebook
    });
  };
  
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'approved':
        return <Badge className="bg-green-500">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500">Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-500">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">eBook Management</h1>
      </div>
      
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Search by title..."
            value={search}
            onChange={handleSearch}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={selectedCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger id="category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger id="status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-end">
          <Button variant="outline" onClick={resetFilters}>Reset Filters</Button>
        </div>
      </div>
      
      {/* Ebooks Table */}
      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>File Type</TableHead>
              <TableHead>Price (coins)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedEbooks.length > 0 ? (
              paginatedEbooks.map((ebook: Ebook) => {
                const category = categories.find(c => c.id === ebook.categoryId);
                const isPending = ebook.status === 'pending';
                
                return (
                  <TableRow key={ebook.id}>
                    <TableCell className="font-medium max-w-xs truncate">{ebook.title}</TableCell>
                    <TableCell>{ebook.authorName}</TableCell>
                    <TableCell>{category?.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {ebook.fileType?.toUpperCase() || 'PDF'}
                      </Badge>
                    </TableCell>
                    <TableCell>{ebook.price} coins</TableCell>
                    <TableCell>{getStatusBadge(ebook.status)}</TableCell>
                    <TableCell className="text-right space-x-2">
                      {isPending && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-green-500"
                            onClick={() => handleApprove(ebook.id)}
                            disabled={isProcessing}
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleReject(ebook.id)}
                            disabled={isProcessing}
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleViewDetails(ebook)}
                        title="View Details"
                      >
                        <Info className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => viewBuyRequests(ebook.id)}
                        title="View Buy Requests"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleViewPDF(ebook)}
                        title="View PDF"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDownloadPDF(ebook)}
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => confirmDelete(ebook.id)}
                        disabled={isProcessing}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No eBooks found matching your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      {filteredEbooks.length > ITEMS_PER_PAGE && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <PaginationItem key={page}>
                <PaginationLink 
                  isActive={currentPage === page}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            
            <PaginationItem>
              <PaginationNext 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
      
      {/* Buy Requests Dialog */}
      <Dialog open={buyRequestsDialog.open} onOpenChange={(open) => setBuyRequestsDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Buy Requests
            </DialogTitle>
            <DialogDescription>
              Manage purchase requests for this eBook
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-96 overflow-y-auto">
            {buyRequestsDialog.requests.length > 0 ? (
              <div className="space-y-4">
                {buyRequestsDialog.requests.map((request: any) => (
                  <div key={request._id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-medium">{request.userName}</h4>
                        <p className="text-sm text-muted-foreground">{request.userEmail}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {request.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => handleApproveBuyRequest(request._id)}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600"
                              onClick={() => handleRejectBuyRequest(request._id)}
                            >
                              <X className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {request.status === 'approved' && (
                          <Badge className="bg-green-500">Approved</Badge>
                        )}
                        {request.status === 'rejected' && (
                          <Badge className="bg-red-500">Rejected</Badge>
                        )}
                      </div>
                    </div>
                    {request.message && (
                      <p className="text-sm text-muted-foreground">{request.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      Requested on: {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No buy requests</h3>
                <p className="text-muted-foreground">No one has requested to purchase this eBook yet.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* eBook Details Dialog */}
      <Dialog open={ebookDetailsDialog.open} onOpenChange={(open) => setEbookDetailsDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              eBook Details
            </DialogTitle>
            <DialogDescription>
              Complete information about this eBook
            </DialogDescription>
          </DialogHeader>
          
          {ebookDetailsDialog.ebook && (
            <div className="space-y-6">
              {/* Cover Image */}
              <div className="flex justify-center">
                <div className="relative w-64 h-80 rounded-lg overflow-hidden border">
                  {ebookDetailsDialog.ebook.coverImage ? (
                    <img
                      src={imageUtils.getImageUrl(ebookDetailsDialog.ebook.coverImage)}
                      alt={ebookDetailsDialog.ebook.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) {
                          fallback.classList.remove('hidden');
                        }
                      }}
                    />
                  ) : null}
                  <div className={`absolute inset-0 bg-gray-200 flex items-center justify-center ${ebookDetailsDialog.ebook.coverImage ? 'hidden' : ''}`}>
                    <div className="text-center">
                      <span className="text-gray-500 text-sm block">No cover image</span>
                      <span className="text-gray-400 text-xs block mt-1">
                        {ebookDetailsDialog.ebook.coverImage ? 'Image failed to load' : 'No image uploaded'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Title</h3>
                    <p className="text-muted-foreground">{ebookDetailsDialog.ebook.title}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Description</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{ebookDetailsDialog.ebook.description}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Author</h3>
                    <p className="text-muted-foreground">{ebookDetailsDialog.ebook.authorName}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Category</h3>
                    <p className="text-muted-foreground">
                      {categories.find(c => c.id === ebookDetailsDialog.ebook.categoryId)?.name || 'Unknown'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Price</h3>
                    <p className="text-muted-foreground">{ebookDetailsDialog.ebook.price} coins</p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">File Information</h3>
                    <div className="space-y-2">
                      <p className="text-muted-foreground">
                        <span className="font-medium">Type:</span> {ebookDetailsDialog.ebook.fileType?.toUpperCase() || 'PDF'}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium">Original Name:</span> {ebookDetailsDialog.ebook.originalFileName || 'N/A'}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium">Size:</span> {ebookDetailsDialog.ebook.fileSize ? `${(ebookDetailsDialog.ebook.fileSize / 1024 / 1024).toFixed(2)} MB` : 'N/A'}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Status</h3>
                    <div>{getStatusBadge(ebookDetailsDialog.ebook.status)}</div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Created</h3>
                    <p className="text-muted-foreground">
                      {new Date(ebookDetailsDialog.ebook.createdAt).toLocaleDateString()} at {new Date(ebookDetailsDialog.ebook.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  {/* Debug Information - Remove this after fixing */}
                  <div className="col-span-2 mt-4 p-3 bg-gray-100 rounded-lg">
                    <h3 className="font-semibold text-sm mb-2 text-gray-600">Debug Info (Remove after fixing)</h3>
                    <div className="text-xs text-gray-500 space-y-1">
                      <p><strong>Cover Image Value:</strong> {ebookDetailsDialog.ebook.coverImage || 'null/undefined'}</p>
                      <p><strong>Cover Image URL:</strong> {imageUtils.getImageUrl(ebookDetailsDialog.ebook.coverImage)}</p>
                      <p><strong>File URL:</strong> {ebookDetailsDialog.ebook.fileUrl || 'null/undefined'}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => handleViewPDF(ebookDetailsDialog.ebook)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Document
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDownloadPDF(ebookDetailsDialog.ebook)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEbookDetailsDialog({ open: false, ebook: null });
                    viewBuyRequests(ebookDetailsDialog.ebook.id);
                  }}
                >
                  <Users className="h-4 w-4 mr-2" />
                  View Buy Requests
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!ebookToDelete} onOpenChange={(open) => !open && setEbookToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this eBook.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isProcessing}>
              {isProcessing ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminEbooks;
