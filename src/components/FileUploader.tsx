
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelected }) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setIsDragActive(false);
    
    if (acceptedFiles.length === 0) {
      toast.error('Please upload a valid image or PDF file');
      return;
    }

    const file = acceptedFiles[0];
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size should be less than 5MB');
      return;
    }

    onFileSelected(file);
  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragReject } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'application/pdf': []
    },
    maxFiles: 1
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 transition-all ease-in-out duration-200 focus:outline-none cursor-pointer",
          isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary",
          isDragReject && "border-red-500 bg-red-50"
        )}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center gap-4">
          <div className="bg-primary/10 p-3 rounded-full">
            <Upload className="h-6 w-6 text-primary" />
          </div>
          
          <div className="text-center">
            <p className="font-medium text-gray-700">
              Drag and drop your receipt here
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse files (JPG, PNG, PDF)
            </p>
          </div>

          <Button variant="outline" type="button" className="mt-2">
            Select File
          </Button>
        </div>
      </div>

      <div className="text-xs text-gray-500 mt-2 text-center">
        Max file size: 5MB
      </div>
    </div>
  );
};

export default FileUploader;
