
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ReceiptPreviewProps {
  file: File | null;
}

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ file }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    // If it's a PDF, we'll show a placeholder
    if (file.type === 'application/pdf') {
      setPreviewUrl(null);
      setLoading(false);
      return;
    }

    // Create a URL for the image
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setLoading(false);

    // Cleanup function
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  if (!file) return null;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="text-sm font-medium mb-2">Receipt Preview</div>
        
        {loading ? (
          <Skeleton className="h-[200px] w-full rounded-md" />
        ) : file.type === 'application/pdf' ? (
          <div className="h-[200px] flex items-center justify-center bg-gray-100 rounded-md">
            <div className="text-center">
              <FileText className="h-10 w-10 mx-auto text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">{file.name}</p>
              <p className="text-xs text-gray-500">PDF Preview not available</p>
            </div>
          </div>
        ) : previewUrl ? (
          <div className="relative h-[200px] overflow-hidden rounded-md bg-gray-100 flex items-center justify-center">
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div className="h-[200px] flex items-center justify-center bg-gray-100 rounded-md">
            <p className="text-sm text-gray-400">Preview not available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReceiptPreview;
