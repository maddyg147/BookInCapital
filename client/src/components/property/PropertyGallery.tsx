import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogPortal, 
  DialogOverlay,
  DialogClose 
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

const PropertyGallery = ({ images, title }: PropertyGalleryProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFullGallery, setShowFullGallery] = useState(false);

  // Safe guard against empty images array
  if (!images || !images.length) {
    images = [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800&q=80'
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
    <div className="px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        {/* Main Image (Larger) */}
        <div 
          className="md:col-span-2 md:row-span-2 rounded-xl overflow-hidden relative group h-64 md:h-auto cursor-pointer"
          onClick={() => setShowFullGallery(true)}
        >
          <img 
            src={images[0]} 
            className="img-proportionate transition-transform duration-300 group-hover:scale-105" 
            alt={`${title} - main view`} 
          />
          
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setShowFullGallery(true);
            }}
            className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-md shadow-md flex items-center space-x-2 opacity-90 hover:opacity-100 transition"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="text-sm font-medium">Show all photos</span>
          </button>
        </div>
        
        {/* Smaller Images (Grid layout) */}
        {images.length > 1 && (
          <div className="hidden md:block rounded-xl overflow-hidden h-[180px]">
            <img 
              src={images[1]} 
              className="img-proportionate hover:opacity-90 transition cursor-pointer" 
              alt={`${title} - additional view 1`}
              onClick={() => setShowFullGallery(true)}
            />
          </div>
        )}
        
        {images.length > 2 && (
          <div className="hidden md:block rounded-xl overflow-hidden h-[180px]">
            <img 
              src={images[2]} 
              className="img-proportionate hover:opacity-90 transition cursor-pointer" 
              alt={`${title} - additional view 2`}
              onClick={() => setShowFullGallery(true)}
            />
          </div>
        )}
        
        {images.length > 3 && (
          <div className="hidden md:block rounded-xl overflow-hidden h-[180px]">
            <img 
              src={images[3]} 
              className="img-proportionate hover:opacity-90 transition cursor-pointer" 
              alt={`${title} - additional view 3`}
              onClick={() => setShowFullGallery(true)}
            />
          </div>
        )}
        
        {images.length > 4 && (
          <div className="hidden md:block rounded-xl overflow-hidden h-[180px] relative">
            <img 
              src={images[4]} 
              className="img-proportionate hover:opacity-80 transition cursor-pointer" 
              alt={`${title} - additional view 4`}
              onClick={() => setShowFullGallery(true)}
            />
            {images.length > 5 && (
              <div 
                className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer"
                onClick={() => setShowFullGallery(true)}
              >
                <span className="text-white text-lg font-semibold">+{images.length - 5} more</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full gallery modal */}
      <Dialog open={showFullGallery} onOpenChange={setShowFullGallery}>
        <DialogPortal>
          <DialogOverlay />
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="w-[90vw] h-[90vh] max-w-[90vw] max-h-[90vh] bg-white dark:bg-gray-900 rounded-lg overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <h2 className="text-xl font-bold">{title} - Photos</h2>
                <DialogClose asChild>
                  <button 
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Close gallery"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </DialogClose>
              </div>
              
              <div className="flex-1 bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                <div className="h-full w-full flex items-center justify-center p-4">
                  <img
                    src={images[currentImageIndex]}
                    alt={`${title} - photo ${currentImageIndex + 1} of ${images.length}`}
                    className="max-h-[calc(90vh-150px)] max-w-[85vw] object-contain"
                  />
                </div>
                
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-6 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    
                    <button
                      onClick={nextImage}
                      className="absolute right-6 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
                
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </div>
              
              {images.length > 1 && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 overflow-x-auto">
                  <div className="flex gap-2">
                    {images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={cn(
                          "h-16 w-24 flex-shrink-0 rounded-md overflow-hidden border-2",
                          currentImageIndex === index ? "border-[#FF385C]" : "border-transparent"
                        )}
                      >
                        <img
                          src={image}
                          alt={`${title} thumbnail ${index + 1}`}
                          className="img-proportionate"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogPortal>
      </Dialog>
    </div>
  );
};

export default PropertyGallery;
