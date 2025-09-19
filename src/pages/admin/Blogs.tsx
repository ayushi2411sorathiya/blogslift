
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Star, EyeIcon, Archive, RotateCcw, Download, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 10;

const AdminBlogs: React.FC = () => {
  const navigate = useNavigate();
  const { categories, deleteBlog, updateBlog, fetchPaginatedBlogs } = useBlog();
  const [blogs, setBlogs] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [blogToDelete, setBlogToDelete] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);
  const [totalBlogs, setTotalBlogs] = useState(0);
  
  // Fetch blogs from API
  const fetchBlogs = async () => {
    try {
      setIsLoading(true);
      const params: any = {
        page: currentPage,
        limit: ITEMS_PER_PAGE
      };
      
      if (search) params.search = search;
      if (selectedCategory !== 'all') params.categoryId = selectedCategory;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      
      const response = await fetchPaginatedBlogs(params);
      setBlogs(response.blogs);
      setPagination(response.pagination);
      setTotalBlogs(response.count);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      toast.error('Failed to fetch blogs');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Load blogs on component mount and when filters change
  useEffect(() => {
    fetchBlogs();
  }, [currentPage, search, selectedCategory, selectedStatus]);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };
  
  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setCurrentPage(1); // Reset to first page on filter change
  };

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);
    setCurrentPage(1); // Reset to first page on filter change
  };
  
  const handleFeaturedToggle = async (blogId: string, currentFeatured: boolean) => {
    setIsProcessing(true);
    try {
      await updateBlog(blogId, { featured: !currentFeatured });
      toast.success(`Blog ${!currentFeatured ? 'marked as featured' : 'removed from featured'}`);
      await fetchBlogs(); // Refresh the current page
    } catch (error) {
      console.error('Error toggling featured status:', error);
      toast.error('Failed to update featured status');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleArchiveToggle = async (blogId: string, currentStatus: string) => {
    setIsProcessing(true);
    try {
      if (currentStatus === 'archived') {
        await updateBlog(blogId, { status: 'published' });
        toast.success('Blog unarchived successfully');
      } else {
        await updateBlog(blogId, { status: 'archived' });
        toast.success('Blog archived successfully');
      }
      await fetchBlogs(); // Refresh the current page
    } catch (error) {
      console.error('Error toggling archive status:', error);
      toast.error('Failed to update archive status');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleEdit = (blogId: string) => {
    // Navigate to edit blog page
    navigate(`/edit-blog/${blogId}`);
  };
  
  const confirmDelete = (blogId: string) => {
    setBlogToDelete(blogId);
  };
  
  const handleDelete = async () => {
    if (!blogToDelete) return;
    
    setIsProcessing(true);
    try {
      await deleteBlog(blogToDelete);
      toast.success('Blog deleted successfully');
      setBlogToDelete(null);
      await fetchBlogs(); // Refresh the current page
    } catch (error) {
      console.error('Error deleting blog:', error);
      toast.error('Failed to delete blog');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleViewBlog = (blogId: string) => {
    window.open(`/blog/${blogId}`, '_blank');
  };
  
  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedStatus('all');
    setCurrentPage(1);
  };
  
  // Export to CSV function
  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    // Add headers
    csvContent += "ID,Title,Author,Category,Status,Featured,Views,Likes,Comments,Date\n";
    
    // Add blog data
    blogs.forEach(blog => {
      const category = categories.find(c => c.id === blog.categoryId)?.name || '';
      const date = new Date(blog.createdAt).toLocaleDateString();
      csvContent += `${blog.id},"${blog.title.replace(/"/g, '""')}",${blog.authorName},${category},${blog.status},${blog.featured},${blog.views || 0},${blog.likes || 0},${blog.commentCount || 0},${date}\n`;
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "blogs_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Blogs exported successfully!");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge className="bg-green-500">Published</Badge>;
      case 'archived':
        return <Badge className="bg-gray-500">Archived</Badge>;
      case 'draft':
        return <Badge className="bg-yellow-500">Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog Management</h1>
          <p className="text-muted-foreground">Manage all blogs in the system</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              id="search"
              placeholder="Search by title or description..."
              value={search}
              onChange={handleSearch}
              className="pl-10"
            />
          </div>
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
          <Select value={selectedStatus} onValueChange={handleStatusChange}>
            <SelectTrigger id="status">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-end">
          <Button variant="outline" onClick={resetFilters}>
            <Filter className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-2xl font-bold">{totalBlogs}</div>
          <div className="text-sm text-muted-foreground">Total Blogs</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-2xl font-bold">{blogs.filter(b => b.status === 'published').length}</div>
          <div className="text-sm text-muted-foreground">Published</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-2xl font-bold">{blogs.filter(b => b.featured).length}</div>
          <div className="text-sm text-muted-foreground">Featured</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-2xl font-bold">{blogs.filter(b => b.status === 'archived').length}</div>
          <div className="text-sm text-muted-foreground">Archived</div>
        </div>
      </div>
      
      {/* Blogs Table */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-2"></div>
                    Loading blogs...
                  </div>
                </TableCell>
              </TableRow>
            ) : blogs.length > 0 ? (
              blogs.map((blog) => {
                const category = categories.find(c => c.id === blog.categoryId);
                return (
                  <TableRow key={blog.id}>
                    <TableCell className="font-medium max-w-xs truncate">
                      <div className="flex flex-col">
                        <span className="truncate">{blog.title}</span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{blog.views || 0} views</span>
                          <span>•</span>
                          <span>{blog.likes || 0} likes</span>
                          <span>•</span>
                          <span>{blog.commentCount || 0} comments</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{blog.authorName}</TableCell>
                    <TableCell>{category?.name || 'Uncategorized'}</TableCell>
                    <TableCell>{getStatusBadge(blog.status)}</TableCell>
                    <TableCell>{new Date(blog.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button 
                        variant={blog.featured ? "default" : "outline"} 
                        size="icon" 
                        onClick={() => handleFeaturedToggle(blog.id, !!blog.featured)}
                        disabled={isProcessing}
                      >
                        <Star className={`h-4 w-4 ${blog.featured ? "text-yellow-400" : ""}`} />
                      </Button>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleViewBlog(blog.id)}>
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(blog.id)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleArchiveToggle(blog.id, blog.status)}
                        disabled={isProcessing}
                      >
                        {blog.status === 'archived' ? (
                          <RotateCcw className="h-4 w-4" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        )}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => confirmDelete(blog.id)}
                        disabled={isProcessing}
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
                  No blogs found matching your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      {pagination && totalBlogs > ITEMS_PER_PAGE && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalBlogs)} of {totalBlogs} blogs
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              
              {Array.from({ length: Math.ceil(totalBlogs / ITEMS_PER_PAGE) }, (_, i) => i + 1)
                .filter(page => {
                  // Show first page, last page, current page, and pages around current
                  return page === 1 || 
                         page === Math.ceil(totalBlogs / ITEMS_PER_PAGE) || 
                         Math.abs(page - currentPage) <= 1;
                })
                .map((page, index, array) => {
                  // Add ellipsis if there's a gap
                  const showEllipsis = index > 0 && page - array[index - 1] > 1;
                  return (
                    <React.Fragment key={page}>
                      {showEllipsis && (
                        <PaginationItem>
                          <span className="px-3 py-2">...</span>
                        </PaginationItem>
                      )}
                      <PaginationItem>
                        <PaginationLink 
                          isActive={currentPage === page}
                          onClick={() => setCurrentPage(page)}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    </React.Fragment>
                  );
                })}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(totalBlogs / ITEMS_PER_PAGE)))}
                  className={currentPage === Math.ceil(totalBlogs / ITEMS_PER_PAGE) ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!blogToDelete} onOpenChange={(open) => !open && setBlogToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this blog post.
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

export default AdminBlogs;
