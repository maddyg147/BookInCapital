import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface SimpleUploadProps {
  onImagesUploaded: (images: string[]) => void;
  maxImages: number;
}

export function SimpleUpload({ onImagesUploaded, maxImages }: SimpleUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsUploading(true);
    
    const files = Array.from(e.target.files);
    const imagesToAdd: string[] = [];
    let processedFiles = 0;
    
    files.forEach(file => {
      const reader = new FileReader();
      
      reader.onload = () => {
        if (reader.result) {
          imagesToAdd.push(reader.result.toString());
        }
        
        processedFiles++;
        
        // If all files are processed, call the callback
        if (processedFiles === files.length) {
          onImagesUploaded(imagesToAdd);
          setIsUploading(false);
        }
      };
      
      reader.onerror = () => {
        processedFiles++;
        
        // If all files are processed, call the callback
        if (processedFiles === files.length) {
          onImagesUploaded(imagesToAdd);
          setIsUploading(false);
        }
      };
      
      reader.readAsDataURL(file);
    });
  };
  
  return (
    <div className="p-4 border border-dashed rounded-md space-y-4">
      {isUploading ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Uploading...</span>
        </div>
      ) : (
        <div>
          <input 
            type="file"
            onChange={handleFileChange}
            accept="image/*"
            multiple
            className="w-full py-2"
          />
          <p className="text-sm text-muted-foreground mt-2">
            Select up to {maxImages} images
          </p>
        </div>
      )}
    </div>
  );
}