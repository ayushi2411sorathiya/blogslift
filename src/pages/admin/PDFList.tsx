import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const PDFList: React.FC = () => {
  const [files, setFiles] = useState<string[]>([]);

  useEffect(() => {
    axios.get('/api/upload/pdf-list').then(res => {
      setFiles(res.data.files || []);
    });
  }, []);

  return (
    <div className="max-w-2xl mx-auto mt-20 p-6 border rounded">
      <h2 className="text-2xl font-bold mb-4">Uploaded PDFs</h2>
      <ul>
        {files.map(file => (
          <li key={file} className="flex items-center justify-between mb-2">
            <span>{file}</span>
            <Button asChild>
              <a href={`/uploadsPDF/${file}`} target="_blank" rel="noopener noreferrer" download>
                Download/View
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PDFList; 