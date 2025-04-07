import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface SimpleUploadProps {
  onImagesUploaded: (images: string[]) => void;
  maxImages: number;
}

// Use 4K Ultra HD resolution (3840 × 2160) for professional quality images
const MAX_IMAGE_SIZE = 3840;

export function SimpleUpload({ onImagesUploaded, maxImages }: SimpleUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  
  // Resize image to 4K resolution (3840x2160) max dimensions while maintaining aspect ratio
  const resizeImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Create a FileReader to read the file
      const reader = new FileReader();
      
      // Set up FileReader callbacks
      reader.onload = (readerEvent) => {
        // Create an image to calculate dimensions
        const img = new Image();
        
        // Set up image callbacks
        img.onload = () => {
          // Calculate new dimensions while maintaining aspect ratio
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > MAX_IMAGE_SIZE) {
              height = Math.round(height * (MAX_IMAGE_SIZE / width));
              width = MAX_IMAGE_SIZE;
            }
          } else {
            if (height > MAX_IMAGE_SIZE) {
              width = Math.round(width * (MAX_IMAGE_SIZE / height));
              height = MAX_IMAGE_SIZE;
            }
          }
          
          // Create a canvas and resize the image
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          
          // Draw resized image on canvas
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          // Use PNG format for lossless quality with 4K images
          const dataURL = canvas.toDataURL('image/png');
          
          resolve(dataURL);
        };
        
        img.onerror = () => {
          reject(new Error('Failed to load image'));
        };
        
        // Start loading the image
        if (readerEvent.target?.result) {
          img.src = readerEvent.target.result as string;
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      
      // Start reading the file
      reader.readAsDataURL(file);
    });
  };
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsUploading(true);
    
    const files = Array.from(e.target.files);
    const imagesToAdd: string[] = [];
    
    try {
      // Process files one at a time
      for (const file of files) {
        if (file.type.startsWith('image/')) {
          // Resize to 4K and save as lossless PNG
          const resizedImage = await resizeImage(file);
          imagesToAdd.push(resizedImage);
        }
      }
      
      // Call the callback with all processed images
      onImagesUploaded(imagesToAdd);
    } catch (error) {
      console.error('Error processing images:', error);
    } finally {
      setIsUploading(false);
    }
  };
  
  return (
    <div className="p-4 border border-dashed rounded-md space-y-4">
      {isUploading ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Processing 4K images (may take longer for high-resolution files)...</span>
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
            Select up to {maxImages} images (4K Ultra HD with lossless PNG format)
          </p>
        </div>
      )}
    </div>
  );
}