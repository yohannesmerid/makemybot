import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { DocumentFile } from '../types';

interface UploadAreaProps {
  onUpload: (file: DocumentFile) => void;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    
    // Strict file type validation to prevent binary garbage in RAG context
    const validExtensions = ['.txt', '.md', '.json', '.csv', '.js', '.ts'];
    const hasValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    
    if (!hasValidExtension) {
       setError("Invalid file type. Please upload text-based files (.txt, .md, .json) for this demo.");
       return;
    }

    setIsProcessing(true);
    
    try {
      const text = await file.text();
      
      const newDoc: DocumentFile = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        size: file.size,
        content: text,
        uploadDate: new Date().toLocaleDateString()
      };

      onUpload(newDoc);
    } catch (err) {
      setError("Failed to read file content. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`
        border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer
        ${isDragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'}
      `}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        className="hidden"
        accept=".txt,.md,.json,.csv" 
      />
      
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="bg-brand-100 p-4 rounded-full text-brand-600">
          {isProcessing ? (
             <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full"></div>
          ) : (
             <Upload size={32} />
          )}
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-slate-800">
            {isProcessing ? 'Processing Document...' : 'Upload Knowledge Base'}
          </h3>
          <p className="text-slate-500 mt-1">
            Drag & drop or click to upload. <br/>
            <span className="text-xs text-slate-400">(Supports .txt, .md, .json for this demo)</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-2 bg-red-50 text-red-600 text-sm rounded flex items-center justify-center gap-2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </div>
  );
};

export default UploadArea;