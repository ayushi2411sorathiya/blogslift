
import React, { useState, useEffect } from 'react';
import { useBlog } from '@/context/BlogContext';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MessageSquare,
  FileText,
  BookOpen,
  Search,
  Filter,
  Trash2,
  Eye,
  Calendar,
  Flag,
  CheckCircle,
  Download,
  RefreshCw,
  User,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { commentService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';
import { formatSimpleText } from '@/utils/textUtils';

// Define comment type
type Comment = {
  _id: string;
  blogId: string;
  userId: string;
  userName: string;
  userImage?: string;
  content: string;
  createdAt: Date;
  reported?: boolean;
  approved?: boolean;
  blogTitle?: string;
  blogSlug?: string;
  reportReason?: string;
  reportedBy?: string;
  reportedAt?: Date;
};

// Pagination response type
type PaginationData = {
  next?: { page: number; limit: number };
  prev?: { page: number; limit: number };
};

type CommentsResponse = {
  data: Comment[];
  pagination: PaginationData;
  count: number;
};

const AdminComments: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalComments, setTotalComments] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedContentType, setSelectedContentType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  
  // Pagination config
  const itemsPerPage = 10;

  // Fetch comments on component mount and when filters change
  useEffect(() => {
    fetchComments();
  }, [currentPage, search, selectedContentType, selectedStatus, selectedDate]);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());
      
      if (search) {
        params.append('content', search);
      }
      
      if (selectedStatus !== 'all') {
        if (selectedStatus === 'reported') {
          params.append('reported', 'true');
        } else if (selectedStatus === 'pending') {
          params.append('approved', 'false');
        } else if (selectedStatus === 'approved') {
          params.append('approved', 'true');
        }
      }
      
      // Add date filter if needed
      if (selectedDate !== 'all') {
        const now = new Date();
        let startDate = new Date();
        
        switch (selectedDate) {
          case 'today':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'this-week': {
            const firstDayOfWeek = new Date(now);
            firstDayOfWeek.setDate(now.getDate() - now.getDay());
            startDate = firstDayOfWeek;
            break;
          }
          case 'this-month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        }
        
        params.append('createdAt[gte]', startDate.toISOString());
      }
      
      const response = await commentService.getAllComments(params.toString());
      
      if (response && Array.isArray(response)) {
        // Handle legacy response format
        setComments(response);
        setTotalPages(Math.ceil(response.length / itemsPerPage));
        setTotalComments(response.length);
      } else if (response && response.data) {
        // Handle new paginated response format
        setComments(response.data);
        setTotalComments(response.count);
        
        // Calculate total pages based on count
        setTotalPages(Math.ceil(response.count / itemsPerPage));
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Failed to fetch comments');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    await fetchComments();
    setIsRefreshing(false);
  };
  
  // Reset filters
  const resetFilters = () => {
    setSearch('');
    setSelectedContentType('all');
    setSelectedStatus('all');
    setSelectedDate('all');
    setCurrentPage(1);
  };
  
  // Open delete dialog
  const openDeleteDialog = (commentId: string) => {
    setCommentToDelete(commentId);
    setIsDeleteDialogOpen(true);
  };
  
  // Delete comment
  const handleDeleteComment = async () => {
    if (commentToDelete) {
      try {
        await commentService.deleteComment(commentToDelete);
        setComments(prev => prev.filter(comment => comment._id !== commentToDelete));
        toast.success("Comment deleted successfully");
        setIsDeleteDialogOpen(false);
        setCommentToDelete(null);
        
        // Refresh data to update pagination
        await fetchComments();
      } catch (error) {
        console.error('Error deleting comment:', error);
        toast.error('Failed to delete comment');
      }
    }
  };
  
  // Approve comment
  const handleApproveComment = async (commentId: string) => {
    try {
      await commentService.updateComment(commentId, { approved: true });
      setComments(prev => prev.map(comment => 
        comment._id === commentId ? { ...comment, approved: true } : comment
      ));
      toast.success("Comment approved");
    } catch (error) {
      console.error('Error approving comment:', error);
      toast.error('Failed to approve comment');
    }
  };
  
  // Toggle reported status
  const handleToggleReported = async (commentId: string) => {
    try {
      const comment = comments.find(c => c._id === commentId);
      const newReportedStatus = !comment?.reported;
      
      await commentService.updateComment(commentId, { 
        reported: newReportedStatus,
        reportedAt: newReportedStatus ? new Date() : null,
        reportReason: newReportedStatus ? 'Manually flagged by admin' : null
      });
      
      setComments(prev => prev.map(comment => 
        comment._id === commentId ? { 
          ...comment, 
          reported: newReportedStatus,
          reportedAt: newReportedStatus ? new Date() : null,
          reportReason: newReportedStatus ? 'Manually flagged by admin' : null
        } : comment
      ));
      
      toast.success(newReportedStatus ? "Comment marked as reported" : "Report flag cleared");
    } catch (error) {
      console.error('Error updating comment status:', error);
      toast.error('Failed to update comment status');
    }
  };

  // Open comment detail dialog
  const openCommentDetail = (comment: Comment) => {
    setSelectedComment(comment);
    setIsDetailDialogOpen(true);
  };
  
  // Export comments as CSV
  const exportToCSV = () => {
    const headers = "ID,Content,User,Blog Title,Date,Reported,Approved,Report Reason\n";
    const csvData = comments.map(comment => 
      `${comment._id},"${comment.content.replace(/"/g, '""')}","${comment.userName}","${(comment.blogTitle || 'Unknown').replace(/"/g, '""')}",${new Date(comment.createdAt).toLocaleDateString()},${comment.reported || false},${comment.approved || false},"${(comment.reportReason || '').replace(/"/g, '""')}"`
    ).join('\n');
    
    const blob = new Blob([headers + csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comments_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success("Comments exported successfully");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Comment Management</h1>
          <p className="text-muted-foreground">Moderate and manage comments across blogs and ebooks</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={refreshData} disabled={isRefreshing} variant="outline">
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={exportToCSV} className="gap-2">
            <Download size={16} /> Export CSV
          </Button>
        </div>
      </div>
      
      <Card>
        <CardContent className="pt-6">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-end mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search comments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Select value={selectedContentType} onValueChange={setSelectedContentType}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="All Content" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Content</SelectItem>
                  <SelectItem value="blog">Blogs</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reported">Reported</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="All Time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="this-week">This Week</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={resetFilters} className="gap-2">
                <Filter size={16} /> Reset
              </Button>
            </div>
          </div>
          
          {/* Comments Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead className="w-[40%]">Comment</TableHead>
                <TableHead>Blog</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <TableRow key={comment._id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          {comment.userImage && (
                            <AvatarImage 
                              src={imageUtils.getImageUrl(comment.userImage)} 
                              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            />
                          )}
                          <AvatarFallback>{comment.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{comment.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div 
                        className="text-sm truncate"
                        dangerouslySetInnerHTML={{ 
                          __html: formatSimpleText(
                            comment.content.length > 80
                              ? `${comment.content.substring(0, 80)}...`
                              : comment.content
                          )
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-blue-500" />
                        <span className="text-xs text-muted-foreground">
                          {comment.blogTitle && comment.blogTitle.length > 20
                            ? `${comment.blogTitle.substring(0, 20)}...`
                            : comment.blogTitle || 'Unknown Blog'
                          }
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar size={14} />
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {comment.reported && (
                          <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800 text-xs">
                            <Flag size={12} className="mr-1" />
                            Reported
                          </Badge>
                        )}
                        {!comment.approved && (
                          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800 text-xs">
                            <Clock size={12} className="mr-1" />
                            Pending
                          </Badge>
                        )}
                        {!comment.reported && comment.approved && (
                          <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800 text-xs">
                            <CheckCircle size={12} className="mr-1" />
                            Approved
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleToggleReported(comment._id)}
                          className={comment.reported ? "text-red-500" : "text-gray-500"}
                          title={comment.reported ? "Clear report flag" : "Mark as reported"}
                        >
                          <Flag size={16} />
                        </Button>
                        
                        {!comment.approved && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleApproveComment(comment._id)}
                            className="text-green-500"
                            title="Approve comment"
                          >
                            <CheckCircle size={16} />
                          </Button>
                        )}
                        
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => openCommentDetail(comment)}
                          title="View full comment"
                        >
                          <Eye size={16} />
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => openDeleteDialog(comment._id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          title="Delete comment"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex flex-col items-center">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No comments found matching your search criteria.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalComments)} of {totalComments} comments
              </div>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink 
                          isActive={currentPage === pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Comment Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Comment Details</DialogTitle>
            <DialogDescription>
              View full comment information and moderation details
            </DialogDescription>
          </DialogHeader>
          
          {selectedComment && (
            <div className="space-y-6">
              {/* User Info */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Avatar className="h-12 w-12">
                  {selectedComment.userImage && (
                    <AvatarImage 
                      src={imageUtils.getImageUrl(selectedComment.userImage)} 
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                  <AvatarFallback>{selectedComment.userName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{selectedComment.userName}</h3>
                  <p className="text-sm text-muted-foreground">
                    Commented on {new Date(selectedComment.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              
              {/* Blog Info */}
              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                <FileText size={16} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {selectedComment.blogTitle || 'Unknown Blog'}
                </span>
              </div>
              
              {/* Comment Content */}
              <div className="space-y-2">
                <h4 className="font-medium">Comment Content:</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{selectedComment.content}</p>
                </div>
              </div>
              
              {/* Status Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Moderation Status:</h4>
                  <div className="flex gap-2">
                    {selectedComment.reported && (
                      <Badge variant="outline" className="bg-red-100 text-red-800">
                        <Flag size={12} className="mr-1" />
                        Reported
                      </Badge>
                    )}
                    {!selectedComment.approved && (
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                        <Clock size={12} className="mr-1" />
                        Pending
                      </Badge>
                    )}
                    {!selectedComment.reported && selectedComment.approved && (
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        <CheckCircle size={12} className="mr-1" />
                        Approved
                      </Badge>
                    )}
                  </div>
                </div>
                
                {selectedComment.reported && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Report Information:</h4>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-800">
                        <strong>Reason:</strong> {selectedComment.reportReason || 'No reason provided'}
                      </p>
                      {selectedComment.reportedAt && (
                        <p className="text-xs text-red-600 mt-1">
                          Reported on {new Date(selectedComment.reportedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  variant="outline"
                  onClick={() => handleToggleReported(selectedComment._id)}
                  className={selectedComment.reported ? "text-red-500" : ""}
                >
                  <Flag size={16} className="mr-2" />
                  {selectedComment.reported ? "Clear Report" : "Mark as Reported"}
                </Button>
                
                {!selectedComment.approved && (
                  <Button 
                    onClick={() => handleApproveComment(selectedComment._id)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle size={16} className="mr-2" />
                    Approve Comment
                  </Button>
                )}
                
                <Button 
                  variant="destructive"
                  onClick={() => {
                    setIsDetailDialogOpen(false);
                    openDeleteDialog(selectedComment._id);
                  }}
                >
                  <Trash2 size={16} className="mr-2" />
                  Delete Comment
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Delete Comment Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteComment}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminComments;
