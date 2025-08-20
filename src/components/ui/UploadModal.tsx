"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, X, File, CheckCircle, AlertCircle } from "lucide-react";

interface UploadFile {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: "pending" | "uploading" | "completed" | "error";
  error?: string;
}

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload?: (files: File[]) => void;
  maxFiles?: number;
  acceptedTypes?: string[];
  maxSize?: number; // in bytes
}

export function UploadModal({
  open,
  onOpenChange,
  onUpload,
  maxFiles = 10,
  acceptedTypes = ["*"],
  maxSize = 10 * 1024 * 1024, // 10MB default
}: UploadModalProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const newUploadFiles: UploadFile[] = fileArray.map((file, index) => ({
      id: `file-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      progress: 0,
      status: file.size > maxSize ? "error" : "pending",
      error: file.size > maxSize ? `File size exceeds ${formatFileSize(maxSize)} limit` : undefined,
    }));

    setUploadFiles(prev => [...prev, ...newUploadFiles].slice(0, maxFiles));
  }, [maxFiles, maxSize]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const removeFile = (id: string) => {
    setUploadFiles(prev => prev.filter(file => file.id !== id));
  };

  const startUpload = () => {
    const validFiles = uploadFiles.filter(file => file.status === "pending");
    
    // Simulate upload progress
    validFiles.forEach(file => {
      setUploadFiles(prev => 
        prev.map(f => f.id === file.id ? { ...f, status: "uploading" } : f)
      );

      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setUploadFiles(prev => 
            prev.map(f => f.id === file.id ? { ...f, progress: 100, status: "completed" } : f)
          );
        } else {
          setUploadFiles(prev => 
            prev.map(f => f.id === file.id ? { ...f, progress } : f)
          );
        }
      }, 200);
    });

    // Convert to mock File objects for the callback
    const mockFiles = validFiles.map(f => ({
      name: f.name,
      size: f.size,
      type: '',
      lastModified: Date.now()
    })) as File[];
    onUpload?.(mockFiles);
  };

  const getStatusIcon = (status: UploadFile["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-accent-success" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-accent-danger" />;
      default:
        return <File className="h-4 w-4 text-text-secondary" />;
    }
  };

  const clearCompleted = () => {
    setUploadFiles(prev => prev.filter(file => file.status !== "completed"));
  };

  const hasCompletedFiles = uploadFiles.some(file => file.status === "completed");
  const hasPendingFiles = uploadFiles.some(file => file.status === "pending");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              isDragOver 
                ? "border-accent-primary bg-accent-primary/5" 
                : "border-border hover:border-accent-primary/50"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-8 w-8 text-text-secondary mb-2" />
            <p className="text-sm text-text-primary mb-1">
              Drop files here or{" "}
              <label className="text-accent-primary hover:underline cursor-pointer">
                browse
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  accept={acceptedTypes.join(",")}
                />
              </label>
            </p>
            <p className="text-xs text-text-secondary">
              Maximum {maxFiles} files, up to {formatFileSize(maxSize)} each
            </p>
          </div>

          {/* File List */}
          {uploadFiles.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {uploadFiles.map((file) => (
                <div key={file.id} className="flex items-center gap-3 p-3 bg-bg-subtle rounded-md">
                  {getStatusIcon(file.status)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => removeFile(file.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-text-secondary">
                        {formatFileSize(file.size)}
                      </span>
                      
                      {file.status === "uploading" && (
                        <>
                          <div className="flex-1">
                            <Progress value={file.progress} className="h-1" />
                          </div>
                          <span className="text-xs text-text-secondary">
                            {Math.round(file.progress)}%
                          </span>
                        </>
                      )}
                      
                      {file.status === "error" && file.error && (
                        <span className="text-xs text-accent-danger">{file.error}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex gap-2">
              {hasCompletedFiles && (
                <Button variant="outline" size="sm" onClick={clearCompleted}>
                  Clear Completed
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              {hasPendingFiles && (
                <Button onClick={startUpload}>
                  Upload {uploadFiles.filter(f => f.status === "pending").length} Files
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}