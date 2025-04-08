import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SimpleUploadProps {
  onImagesUploaded: (images: string[]) => void;
  maxImages: number;
  singleImage?: boolean;
  onSingleImageUploaded?: (image: string) => void;
}

// Use Full HD resolution (1920 × 1080) for better performance
const MAX_IMAGE_SIZE = 1920;
// Use 0.85 quality for JPEG to reduce file size while maintaining good quality
const JPEG_QUALITY = 0.85;
// Maximum allowed image size per image in MB (after compression)
const MAX_IMAGE_SIZE_MB = 3;

export function SimpleUpload({ onImagesUploaded, maxImages, singleImage = false, onSingleImageUploaded }: SimpleUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Resize image to Full HD resolution (1920x1080) max dimensions while maintaining aspect ratio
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
          
          // Use JPEG format with slightly lower quality to reduce file size
          const dataURL = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
          
          // Check the size of the compressed image
          const sizeInBytes = dataURL.length * 0.75; // Base64 encoding overhead is ~33%
          const sizeInMB = sizeInBytes / (1024 * 1024);
          
          if (sizeInMB > MAX_IMAGE_SIZE_MB) {
            reject(new Error(`Image too large (${sizeInMB.toFixed(2)}MB). Maximum size is ${MAX_IMAGE_SIZE_MB}MB per image.`));
            return;
          }
          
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
    setErrorMessage(null);
    setUploadProgress(0);
    
    const files = Array.from(e.target.files).slice(0, maxImages);
    const totalFiles = files.length;
    const imagesToAdd: string[] = [];
    
    try {
      // Process files one at a time
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
          try {
            // Show progress
            setUploadProgress(Math.round(((i) / totalFiles) * 100));
            
            // Resize to Full HD and save as optimized JPEG
            const resizedImage = await resizeImage(file);
            imagesToAdd.push(resizedImage);
          } catch (err) {
            console.error(`Error processing image ${i+1}:`, err);
            setErrorMessage((err instanceof Error) ? err.message : 'Error processing image');
            // Continue with other images
          }
        }
      }
      
      if (imagesToAdd.length > 0) {
        // Calculate total size
        const totalSizeMB = imagesToAdd.reduce((size, img) => {
          return size + (img.length * 0.75) / (1024 * 1024); // Base64 overhead
        }, 0);
        
        console.log(`Total images size: ${totalSizeMB.toFixed(2)}MB`);
        
        // Check total payload size to avoid server limits (20MB)
        if (totalSizeMB > 19) {
          setErrorMessage(`Total image size (${totalSizeMB.toFixed(2)}MB) exceeds server limit. Try fewer or smaller images.`);
        } else {
          // For single image upload mode, use the dedicated callback
          if (singleImage && onSingleImageUploaded) {
            onSingleImageUploaded(imagesToAdd[0]);
          } else {
            // Call the regular callback with processed images
            onImagesUploaded(imagesToAdd);
          }
        }
      }
    } catch (error) {
      console.error('Error processing images:', error);
      setErrorMessage((error instanceof Error) ? error.message : 'Failed to process images');
    } finally {
      setUploadProgress(100);
      setIsUploading(false);
    }
  };
  
  return (
    <div className="p-4 border border-dashed rounded-md space-y-4">
      {errorMessage && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      
      {isUploading ? (
        <div className="space-y-2">
          <div className="flex items-center justify-center py-2">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Processing images ({uploadProgress}%)...</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <div>
          <input 
            type="file"
            onChange={handleFileChange}
            accept="image/*"
            multiple={!singleImage}
            className="w-full py-2"
          />
          <p className="text-sm text-muted-foreground mt-2">
            {singleImage 
              ? `Select a profile image (max size ${MAX_IMAGE_SIZE_MB}MB after compression).`
              : `Select up to ${maxImages} images. Each image should be less than ${MAX_IMAGE_SIZE_MB}MB after compression.`
            }
          </p>
          <p className="text-xs text-muted-foreground">
            Images will be resized to fit Full HD resolution with optimized quality.
          </p>
        </div>
      )}
    </div>
  );
}