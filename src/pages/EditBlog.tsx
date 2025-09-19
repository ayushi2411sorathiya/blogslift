import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { AlertCircle, ArrowLeft, Shield, Star, Eye, Archive, RotateCcw } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import MultipleImageUpload from '@/components/MultipleImageUpload';
import { UploadResponse } from '@/services/uploadService';
import { imageUtils } from '@/utils/imageUtils';
import { formatBlogContent } from '@/utils/textUtils';
import { blogService } from '@/services/api';

const EditBlog = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { categories, updateBlog } = useBlog();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [status, setStatus] = useState('published');
  const [featured, setFeatured] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [blogData, setBlogData] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Handle uploaded image data
  const [coverImageData, setCoverImageData] = useState<UploadResponse | null>(null);
  const [additionalImagesData, setAdditionalImagesData] = useState<UploadResponse[]>([]);
  
  useEffect(() => {
    const fetchBlog = async () => {
      if (!id) return;
      
      try {
        const blog = await blogService.getById(id);
        
        // Check if user owns this blog or is admin
        const userOwnsBlog = blog.authorId === user?.id;
        const userIsAdmin = user?.role === 'admin';
        
        if (!userOwnsBlog && !userIsAdmin) {
          toast.error('You are not authorized to edit this blog');
          navigate('/profile');
          return;
        }
        
        setIsAdmin(userIsAdmin);
        setBlogData(blog);
        setTitle(blog.title);
        setDescription(blog.description);
        setContent(blog.content);
        setCategoryId(blog.categoryId);
        setCoverImage(blog.coverImage);
        setAdditionalImages(blog.additionalImages || []);
        setStatus(blog.status || 'published');
        setFeatured(blog.featured || false);
      } catch (error) {
        console.error('Error fetching blog:', error);
        toast.error('Failed to load blog');
        navigate('/profile');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (isAuthenticated && id) {
      fetchBlog();
    }
  }, [id, isAuthenticated, user, navigate]);
  
  const handleCoverImageUpload = (imageData: UploadResponse) => {
    setCoverImageData(imageData);
    setCoverImage(imageData.filename);
  };
  
  const handleCoverImageRemove = () => {
    setCoverImageData(null);
    setCoverImage('');
  };
  
  const handleAdditionalImagesUpload = (imagesData: UploadResponse[]) => {
    setAdditionalImagesData([...additionalImagesData, ...imagesData]);
    const newImageUrls = imagesData.map(img => img.filename);
    setAdditionalImages([...additionalImages, ...newImageUrls]);
  };
  
  const handleAdditionalImageRemove = (index: number) => {
    const newImagesData = additionalImagesData.filter((_, i) => i !== index);
    const newImageUrls = additionalImages.filter((_, i) => i !== index);
    setAdditionalImagesData(newImagesData);
    setAdditionalImages(newImageUrls);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !description || !content || !categoryId || !coverImage) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const updateData = {
        title,
        description,
        content: processContent(content),
        coverImage: coverImageData ? coverImageData.filename : coverImage,
        additionalImages: additionalImages.length > 0 ? additionalImages : [],
        categoryId,
        ...(isAdmin && { status, featured }) // Only include admin fields if user is admin
      };
      
      await updateBlog(id!, updateData);
      
      // Navigate based on user role
      if (isAdmin) {
        navigate('/admin/blogs');
      } else {
        navigate('/profile');
      }
    } catch (error) {
      console.error('Blog update error:', error);
      // Error toast is handled by axios interceptor
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Use the utility function for better line break handling
  const processContent = (text: string) => {
    return formatBlogContent(text);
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
  
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card p-8 rounded-xl shadow-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be logged in to edit a blog post.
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
        <div className="max-w-3xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-8"></div>
            <div className="space-y-6">
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              onClick={() => isAdmin ? navigate('/admin/blogs') : navigate('/profile')}
              className="mr-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {isAdmin ? 'Back to Admin' : 'Back to Profile'}
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Edit Blog Post</h1>
              {isAdmin && blogData && (
                <p className="text-muted-foreground">
                  Editing blog by <span className="font-medium">{blogData.authorName}</span>
                </p>
              )}
            </div>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Admin Mode</span>
            </div>
          )}
        </div>

        {/* Admin Controls */}
        {isAdmin && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Admin Controls
              </CardTitle>
              <CardDescription>
                Manage blog status and featured status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Blog Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">
                        <div className="flex items-center gap-2">
                          <Eye className="h-4 w-4" />
                          Published
                        </div>
                      </SelectItem>
                      <SelectItem value="draft">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          Draft
                        </div>
                      </SelectItem>
                      <SelectItem value="archived">
                        <div className="flex items-center gap-2">
                          <Archive className="h-4 w-4" />
                          Archived
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Current:</span>
                    {getStatusBadge(status)}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="featured">Featured Status</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="featured"
                      checked={featured}
                      onCheckedChange={setFeatured}
                    />
                    <Label htmlFor="featured">
                      {featured ? 'Featured' : 'Not Featured'}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className={`h-4 w-4 ${featured ? 'text-yellow-500' : 'text-muted-foreground'}`} />
                    <span className="text-sm text-muted-foreground">
                      {featured ? 'This blog will appear in featured sections' : 'This blog will not appear in featured sections'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title*</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a compelling title"
              required
            />
          </div>
          
          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description*</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a brief description (will appear in blog cards)"
              required
              rows={3}
            />
          </div>
          
          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category*</Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Cover Image */}
          <ImageUpload
            onImageUpload={handleCoverImageUpload}
            onImageRemove={handleCoverImageRemove}
            currentImage={coverImage ? imageUtils.getImageUrl(coverImage) : undefined}
            label="Cover Image"
            required
          />
          
          {/* Additional Images */}
          <MultipleImageUpload
            onImagesUpload={handleAdditionalImagesUpload}
            onImageRemove={handleAdditionalImageRemove}
            currentImages={additionalImages.map(img => imageUtils.getImageUrl(img))}
            label="Additional Images"
            maxImages={10}
          />
          
          {/* Content */}
          <div className="space-y-2">
            <Label htmlFor="content">Content*</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog content here..."
              required
              rows={15}
            />
            <p className="text-sm text-muted-foreground">
              Use double line breaks to create paragraphs
            </p>
          </div>
          
          <Separator />
          
          {/* Submit Button */}
          <div className="flex gap-4">
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Updating...' : 'Update Blog'}
            </Button>
            
            <Button 
              type="button" 
              variant="outline"
              onClick={() => isAdmin ? navigate('/admin/blogs') : navigate('/profile')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlog; 