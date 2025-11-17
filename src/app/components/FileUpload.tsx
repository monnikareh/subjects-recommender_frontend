'use client';

import React, { useState, useRef } from 'react';
import {FileText} from "lucide-react";
import {Button} from "@/app/components/Button";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

export default function FileUpload({ onFileUpload }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (pdfFile) {
      setUploadedFile(pdfFile);
      onFileUpload(pdfFile);
    } else {
      alert('Please upload a PDF file');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setUploadedFile(file);
      onFileUpload(file);
    } else {
      alert('Please select a PDF file');
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
          isDragOver
            ? 'border-blue-500 bg-blue-50'
            : uploadedFile
            ? 'border-green-500 bg-green-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="space-y-4">
            <div className="flex justify-center">
                <FileText className="w-12 h-12 md:w-24 md:h-24 text-gray-600" />
            </div>
          
          {uploadedFile ? (
            <div>
                <h3 className="text-lg font-bold text-green-700 mb-2 font-muni">
                File Uploaded Successfully!
              </h3>
                <p className="text-green-600 mb-2 max-w-full truncate sm:max-w-md mx-auto">
                    {uploadedFile.name}
                </p>
                <p className="text-sm text-gray-600">
                Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-muni font-bold text-gray-700 mb-2">
                Upload Your Syllabus
              </h3>
              <p className="text-gray-600 mb-4">
                Drag and drop your PDF syllabus here, or click to browse
              </p>
              <Button
                type="button">
                Choose File
              </Button>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Supported format: PDF
        </p>
      </div>
    </div>
  );
}

