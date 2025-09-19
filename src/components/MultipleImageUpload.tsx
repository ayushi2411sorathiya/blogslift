import React, { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, X, Image as ImageIcon, Plus } from 'lucide-react';
import { uploadService, UploadResponse } from '@/services/uploadService';
import { toast } from 'sonner';
import { imageUtils } from '@/utils/imageUtils';

interface MultipleImageUploadProps {
  onImagesUpload: (imagesData: UploadResponse[]) => void;
  onImageRemove?: (index: number) => void;
  currentImages?: string[];
  label?: string;
  maxImages?: number;
  className?: string;
}

const MultipleImageUpload: React.FC<MultipleImageUploadProps> = ({
  onImagesUpload,
  onImageRemove,
  currentImages = [],
  label = 'Upload Images',
  maxImages = 10,
  className = ''
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [previews, setPreviews] = useState<string[]>(currentImages);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(async (files: FileList) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    
    // Check if adding these files would exceed the limit
    if (previews.length + fileArray.length > maxImages) {
      toast.error(`You can only upload up to ${maxImages} images`);
      return;
    }

    // Validate files
    for (const file of fileArray) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select valid image files only');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Each file must be less than 5MB');
        return;
      }
    }

    setIsUploading(true);
    try {
      const results = await uploadService.uploadMultiple(fileArray);
      const newImageUrls = results.map(result => imageUtils.getImageUrl(result.filename));
      
      setPreviews([...previews, ...newImageUrls]);
      onImagesUpload(results);
      toast.success(`${results.length} image(s) uploaded successfully!`);
    } catch (error) {
      console.error('Upload error:', error);
      // Error toast is handled by the service
    } finally {
      setIsUploading(false);
    }
  }, [previews, maxImages, onImagesUpload]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      handleUpload(files);
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files) {
      handleUpload(files);
    }
  }, [handleUpload]);

  const handleRemove = (index: number) => {
    const newPreviews = previews.filter((_, i) => i !== index);
    setPreviews(newPreviews);
    onImageRemove?.(index);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const canAddMore = previews.length < maxImages;

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>
        {label} <span className="text-muted-foreground">({previews.length}/{maxImages})</span>
      </Label>
      
      <div
        className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading || !canAddMore}
        />

        {/* Image Grid */}
        {previews.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview}
                  alt={`Image ${index + 1}`}
                  className="h-24 w-full object-cover rounded-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = imageUtils.getPlaceholderUrl(200, 150, 'Image Not Found');
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="absolute top-1 right-1 bg-black/50 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upload Area */}
        {canAddMore && (
          <div className="text-center">
            <div className="flex flex-col items-center space-y-2">
              <div className="p-3 rounded-full bg-primary/10">
                <ImageIcon className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium">
                  {isUploading ? 'Uploading...' : 'Drop images here'}
                </p>
                <p className="text-sm text-muted-foreground">
                  or click to browse
                </p>
              </div>
            </div>
            
            <Button
              type="button"
              variant="outline"
              onClick={openFileDialog}
              disabled={isUploading}
              className="btn-primary mt-4"
            >
              <Plus className="mr-2 h-4 w-4" />
              {isUploading ? 'Uploading...' : 'Add Images'}
            </Button>
            
            <p className="text-xs text-muted-foreground mt-2">
              PNG, JPG, GIF up to 5MB each
            </p>
          </div>
        )}

        {!canAddMore && (
          <div className="text-center text-muted-foreground">
            <p>Maximum number of images reached ({maxImages})</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MultipleImageUpload; 