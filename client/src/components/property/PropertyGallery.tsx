import { useState } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

const PropertyGallery = ({ images, title }: PropertyGalleryProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFullGallery, setShowFullGallery] = useState(false);

  // Safe guard against empty images array
  if (!images.length) {
    images = [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
      'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80'
    ];
  }

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  return (
    <div className="px-4 md:px-6 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
        {/* Main Image (Larger) */}
        <div className="md:col-span-2 h-64 md:h-80 rounded-xl overflow-hidden relative group">
          <img 
            src={images[0]} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
            alt={`${title} - main view`} 
          />
          
          <button 
            onClick={() => setShowFullGallery(true)}
            className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-md shadow-md flex items-center space-x-2 opacity-90 hover:opacity-100 transition"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="text-sm font-medium">Show all photos</span>
          </button>
        </div>
        
        {/* Smaller Images (Only visible on md screens and up) */}
        <div className="hidden md:block h-40 rounded-xl overflow-hidden">
          {images[1] && (
            <img 
              src={images[1]} 
              className="w-full h-full object-cover hover:opacity-90 transition cursor-pointer" 
              alt={`${title} - additional view 1`}
              onClick={() => setShowFullGallery(true)}
            />
          )}
        </div>
        <div className="hidden md:block h-40 rounded-xl overflow-hidden">
          {images[2] && (
            <img 
              src={images[2]} 
              className="w-full h-full object-cover hover:opacity-90 transition cursor-pointer" 
              alt={`${title} - additional view 2`}
              onClick={() => setShowFullGallery(true)}
            />
          )}
        </div>
      </div>

      {/* Full gallery modal */}
      <Dialog open={showFullGallery} onOpenChange={setShowFullGallery}>
        <DialogContent className="sm:max-w-[85vw] h-[85vh] p-0 bg-white dark:bg-gray-900">
          <div className="relative h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{title} - Photos</h2>
              <button onClick={() => setShowFullGallery(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 flex items-center justify-center bg-gray-100 dark:bg-gray-800 relative">
              <img
                src={images[currentImageIndex]}
                alt={`${title} - photo ${currentImageIndex + 1} of ${images.length}`}
                className="max-h-full max-w-full object-contain"
              />
              
              <button
                onClick={prevImage}
                className="absolute left-4 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                disabled={images.length <= 1}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              
              <button
                onClick={nextImage}
                className="absolute right-4 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                disabled={images.length <= 1}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} / {images.length}
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 overflow-x-auto">
              <div className="flex gap-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={cn(
                      "h-16 w-24 flex-shrink-0 rounded-md overflow-hidden border-2",
                      currentImageIndex === index ? "border-primary" : "border-transparent"
                    )}
                  >
                    <img
                      src={image}
                      alt={`${title} thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PropertyGallery;
