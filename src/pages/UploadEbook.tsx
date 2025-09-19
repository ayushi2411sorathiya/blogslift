
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const UploadEbook = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    coverImage: null as File | null,
    pdfFile: null as File | null
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileType: 'coverImage' | 'pdfFile') => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, [fileType]: e.target.files?.[0] || null }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.coverImage || !formData.pdfFile) {
      toast.error('Please fill all required fields');
      return;
    }
    
    setIsSubmitting(true);
    
    // Here we would upload the files and create the ebook
    // This is a mock implementation
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      toast.success('Ebook uploaded successfully!');
      navigate('/ebooks');
    } catch (error) {
      console.error('Error uploading ebook:', error);
      toast.error('Failed to upload ebook');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Upload New Ebook</h1>
      
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter ebook title"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your ebook"
              rows={5}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="price">Price (in coins)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              min={0}
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="coverImage">Cover Image</Label>
            <Input
              id="coverImage"
              name="coverImage"
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'coverImage')}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="pdfFile">PDF File</Label>
            <Input
              id="pdfFile"
              name="pdfFile"
              type="file"
              accept=".pdf"
              onChange={(e) => handleFileChange(e, 'pdfFile')}
              required
            />
          </div>
          
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Uploading...' : 'Upload Ebook'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default UploadEbook;
