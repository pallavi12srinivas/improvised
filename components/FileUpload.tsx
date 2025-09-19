
import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  acceptedFileTypes: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, acceptedFileTypes }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full p-4">
      <label
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300
          ${isDragging ? 'border-brand-accent bg-brand-accent/10' : 'border-brand-light/20 bg-brand-dark-secondary hover:bg-brand-light/5'}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadCloud className={`w-12 h-12 mb-4 transition-colors ${isDragging ? 'text-brand-accent' : 'text-brand-light/40'}`} />
          <p className="mb-2 text-lg font-semibold text-brand-light">
            <span className="text-brand-accent">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-brand-light/60">Image or Video files</p>
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="hidden"
          accept={acceptedFileTypes}
          onChange={handleFileChange} 
        />
      </label>
    </div>
  );
};
