
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertCircle, UploadCloud, FileText, X } from 'lucide-react';
import { toast } from 'sonner';
import ImageUpload from '@/components/ImageUpload';
import { UploadResponse, uploadService } from '@/services/uploadService';
import { imageUtils } from '@/utils/imageUtils';

const CreateEbook = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { categories, addEbook } = useBlog();
  
  console.log('Categories loaded:', categories);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Handle uploaded image data
  const [coverImageData, setCoverImageData] = useState<UploadResponse | null>(null);
  const [documentData, setDocumentData] = useState<UploadResponse | null>(null);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Form validation check:', {
      title: !!title,
      description: !!description,
      coverImage: !!coverImage,
      price: !!price,
      categoryId: !!categoryId,
      documentData: !!documentData,
      documentDataUrl: documentData?.url
    });
    
    if (!title || !description || !coverImage || !price || !categoryId || !documentData) {
      toast.error('Please fill in all fields and upload a document file');
      return;
    }
    
    if (isNaN(parseFloat(price)) || parseFloat(price) < 3) {
      toast.error('Price must be at least 3 coins');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const ebookData = {
        title,
        description,
        coverImage,
        fileUrl: documentData.url, // Use the actual uploaded document URL
        fileType: documentData.fileType || 'pdf',
        originalFileName: documentData.originalname,
        fileSize: documentData.size,
        price: parseFloat(price),
        categoryId,
        authorId: user!.id,
        authorName: user!.name,
        authorImage: user?.profileImage
      };
      
      console.log('Submitting ebook data:', ebookData);
      
      await addEbook(ebookData);
      
      toast.success('eBook created successfully!');
      navigate('/ebooks');
    } catch (error) {
      console.error('eBook creation error:', error);
      // Error toast is handled by axios interceptor
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Document upload handler triggered');
    console.log('Files selected:', e.target.files);
    
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      console.log('Selected file:', file.name, file.type, file.size);
      
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/vnd.ms-powerpoint',
        'text/plain'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        console.log('Invalid file type:', file.type);
        toast.error('Please select a valid document file (PDF, DOCX, PPT, PPTX, or TXT)');
        return;
      }
      
      // Validate file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        console.log('File too large:', file.size);
        toast.error('Document file size must be less than 50MB');
        return;
      }
      
      console.log('File validation passed, starting upload...');
      setIsUploadingDocument(true);
      
      try {
        console.log('Calling uploadService.uploadDocument...');
        const uploadedDocument = await uploadService.uploadDocument(file);
        console.log('Document upload response:', uploadedDocument);
        setDocumentData(uploadedDocument as UploadResponse);
        console.log('Document data set in state:', uploadedDocument);
        toast.success('Document uploaded successfully!');
      } catch (error) {
        console.error('Document upload error:', error);
        toast.error('Failed to upload document file');
      } finally {
        setIsUploadingDocument(false);
      }
    } else {
      console.log('No file selected');
    }
  };
  
  const handleDocumentRemove = () => {
    setDocumentData(null);
  };
  
  const handleCoverImageUpload = (imageData: UploadResponse) => {
    console.log('Cover image upload response:', imageData);
    setCoverImageData(imageData);
    setCoverImage(imageData.filename);
    console.log('Cover image state set to:', imageData.filename);
  };
  
  const handleCoverImageRemove = () => {
    setCoverImageData(null);
    setCoverImage('');
  };
  
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card p-8 rounded-xl shadow-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be logged in to create an eBook.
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
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-gradient">Create eBook</h1>
        <p className="text-muted-foreground mb-8">
          Create and publish your eBook to start earning coins
        </p>
        
        <div className="bg-card p-6 rounded-xl shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title*</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter eBook title"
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
                placeholder="Write a description for your eBook"
                required
                rows={3}
              />
            </div>
            
            {/* Cover Image */}
            <ImageUpload
              onImageUpload={handleCoverImageUpload}
              onImageRemove={handleCoverImageRemove}
              currentImage={coverImage ? imageUtils.getImageUrl(coverImage) : undefined}
              label="Cover Image"
              required
            />
            
            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">Price ($)*</Label>
              <Input
                id="price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="3"
                type="number"
                step="1"
                min="3"
                required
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
            
            {/* PDF Upload */}
            <div className="space-y-2">
              <Label htmlFor="documentFile">Upload Document*</Label>
              {!documentData ? (
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                  <input
                    id="documentFile"
                    type="file"
                    accept=".pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,text/plain"
                    onChange={handleDocumentUpload}
                    className="hidden"
                    disabled={isUploadingDocument}
                  />
                  <div 
                    onClick={() => document.getElementById('documentFile')?.click()}
                    className="cursor-pointer"
                  >
                    <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <div className="text-lg font-medium mb-2">
                      {isUploadingDocument ? 'Uploading Document...' : 'Click to upload Document'}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {isUploadingDocument ? 'Please wait...' : 'Document files only, max 50MB'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800">{documentData.originalname}</p>
                        <p className="text-sm text-green-600">
                          {(documentData.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleDocumentRemove}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || isUploadingDocument}
            >
              {isSubmitting ? 'Creating eBook...' : 'Create eBook'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateEbook;
