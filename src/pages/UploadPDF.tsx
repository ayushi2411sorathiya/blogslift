import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import axios from 'axios';
import { toast } from 'sonner';

const UploadPDF: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a PDF file');
    const formData = new FormData();
    formData.append('pdf', file);
    try {
      await axios.post('/api/upload/pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('PDF uploaded successfully!');
      setFile(null);
    } catch {
      toast.error('Failed to upload PDF');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded">
      <h2 className="text-2xl font-bold mb-4">Upload PDF</h2>
      <form onSubmit={handleUpload} className="space-y-4">
        <Input type="file" accept="application/pdf" onChange={handleChange} />
        <Button type="submit">Upload PDF</Button>
      </form>
    </div>
  );
};

export default UploadPDF; 