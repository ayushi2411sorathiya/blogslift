
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import MultipleImageUpload from '@/components/MultipleImageUpload';
import { UploadResponse } from '@/services/uploadService';
import { imageUtils } from '@/utils/imageUtils';
import { formatBlogContent } from '@/utils/textUtils';

const CreateBlog = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { categories, addBlog } = useBlog();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const CONTENT_MIN = 100;
  const CONTENT_MAX = 10000;
  
  // Handle uploaded image data
  const [coverImageData, setCoverImageData] = useState<UploadResponse | null>(null);
  const [additionalImagesData, setAdditionalImagesData] = useState<UploadResponse[]>([]);
  
  useEffect(() => {
    // Reset form if navigated back to this page
    setTitle('');
    setDescription('');
    setContent('');
    setCategoryId('');
    setCoverImage('');
    setAdditionalImages([]);
    setCoverImageData(null);
    setAdditionalImagesData([]);
  }, []);
  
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
    const trimmedContent = content.trim();
    if (trimmedContent.length < CONTENT_MIN) {
      toast.error(`Content must be at least ${CONTENT_MIN} characters`);
      return;
    }
    if (trimmedContent.length > CONTENT_MAX) {
      toast.error(`Content cannot exceed ${CONTENT_MAX} characters`);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await addBlog({
        title,
        description,
        content: processContent(trimmedContent),
        coverImage,
        additionalImages: additionalImages.length > 0 ? additionalImages : undefined,
        categoryId,
        authorId: user!.id,
        authorName: user!.name,
        authorImage: user?.profileImage,
        featured: false
      });
      
      navigate('/');
    } catch (error) {
      console.error('Blog creation error:', error);
      // Error toast is handled by axios interceptor
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Use the utility function for better line break handling
  const processContent = (text: string) => {
    return formatBlogContent(text);
  };
  
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card p-8 rounded-xl shadow-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be logged in to create a blog post.
          </p>
          <Button className="btn-primary" onClick={() => navigate('/login')}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gradient">Create New Blog Post</h1>
        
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
              className="font-mono"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <p>Use double line breaks to create new paragraphs.</p>
              <p>
                {content.trim().length} / {CONTENT_MAX}
                {content.trim().length < CONTENT_MIN && ` (min ${CONTENT_MIN})`}
              </p>
            </div>
          </div>
          
          {/* Submit Button */}
          <div className="pt-4">
            <Button 
              type="submit" 
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Publishing...' : 'Publish Blog Post'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlog;
