import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogClose,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

interface PropertyGalleryProps {
  images: string[];
  videos?: string[] | null;
  title: string;
}

const PropertyGallery = ({ images, videos, title }: PropertyGalleryProps) => {
  // Ensure videos is always an array
  const videoArray = videos || [];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFullGallery, setShowFullGallery] = useState(false);
  const [mediaType, setMediaType] = useState<'images' | 'videos'>('images');
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // Safe guard against empty images array
  if (!images || !images.length) {
    images = [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800&q=80'
    ];
  }
  
  const hasVideos = videoArray.length > 0;

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };
  
  const nextVideo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentVideoIndex((prevIndex) => (prevIndex + 1) % videoArray.length);
  };

  const prevVideo = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentVideoIndex((prevIndex) => (prevIndex - 1 + videoArray.length) % videoArray.length);
  };
  
  const toggleMediaType = () => {
    setMediaType(mediaType === 'images' ? 'videos' : 'images');
  };

  return (
    <div className="py-3 mb-0">
      <div className="grid grid-cols-1 md:property-gallery-grid gap-2 mb-0">
        {/* Main Image (Larger) */}
        <div 
          className="main-image overflow-hidden relative group h-64 md:h-full cursor-pointer rounded-md"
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
          <div className="hidden md:block overflow-hidden rounded-md cursor-pointer" onClick={() => setShowFullGallery(true)}>
            <img 
              src={images[1]} 
              className="img-proportionate hover:opacity-90 transition" 
              alt={`${title} - additional view 1`}
            />
          </div>
        )}
        
        {images.length > 2 && (
          <div className="hidden md:block overflow-hidden rounded-md cursor-pointer" onClick={() => setShowFullGallery(true)}>
            <img 
              src={images[2]} 
              className="img-proportionate hover:opacity-90 transition" 
              alt={`${title} - additional view 2`}
            />
          </div>
        )}
        
        {images.length > 3 && (
          <div className="hidden md:block overflow-hidden rounded-md cursor-pointer" onClick={() => setShowFullGallery(true)}>
            <img 
              src={images[3]} 
              className="img-proportionate hover:opacity-90 transition" 
              alt={`${title} - additional view 3`}
            />
          </div>
        )}
        
        {hasVideos ? (
          // Show video thumbnail in fourth position if videos are available
          <div 
            className="hidden md:block overflow-hidden rounded-md relative cursor-pointer" 
            onClick={() => {
              setShowFullGallery(true);
              setMediaType('videos');
            }}
          >
            <div className="relative w-full h-full bg-black">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-3 rounded-full bg-white/30 backdrop-blur-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 bg-black/70 text-white px-2 py-1 rounded-md text-sm">
                {videoArray.length} video{videoArray.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        ) : images.length > 4 && (
          // Otherwise show the 5th image (if available)
          <div className="hidden md:block overflow-hidden rounded-md relative cursor-pointer" onClick={() => setShowFullGallery(true)}>
            <img 
              src={images[4]} 
              className="img-proportionate hover:opacity-80 transition" 
              alt={`${title} - additional view 4`}
            />
            {images.length > 5 && (
              <div 
                className="absolute inset-0 bg-black/50 flex items-center justify-center"
              >
                <span className="text-white text-lg font-semibold">+{images.length - 5} more</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full gallery modal */}
      <Dialog open={showFullGallery} onOpenChange={setShowFullGallery}>
        <DialogContent className="w-[90vw] h-[90vh] max-w-[90vw] max-h-[90vh] p-0" aria-describedby="gallery-description" hideCloseButton={true}>
          <DialogTitle className="sr-only">{title} - Photo Gallery</DialogTitle>
          <div id="gallery-description" className="sr-only">Gallery view of property photos and videos</div>
          <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl font-bold">{title}</h2>
                
                {hasVideos && (
                  <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1">
                    <button 
                      onClick={() => setMediaType('images')}
                      className={cn(
                        "px-3 py-1 rounded-full text-sm font-medium transition-colors",
                        mediaType === 'images' 
                          ? "bg-white dark:bg-gray-700 shadow" 
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                      )}
                    >
                      Photos
                    </button>
                    <button 
                      onClick={() => setMediaType('videos')}
                      className={cn(
                        "px-3 py-1 rounded-full text-sm font-medium transition-colors",
                        mediaType === 'videos' 
                          ? "bg-white dark:bg-gray-700 shadow" 
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                      )}
                    >
                      Videos
                    </button>
                  </div>
                )}
              </div>
              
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
              {mediaType === 'images' ? (
                // Image display
                <div className="h-full w-full flex items-center justify-center p-4">
                  <img
                    src={images[currentImageIndex]}
                    alt={`${title} - photo ${currentImageIndex + 1} of ${images.length}`}
                    className="max-h-[calc(90vh-150px)] max-w-[85vw] object-contain"
                  />
                  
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
              ) : (
                // Video display
                <div className="h-full w-full flex items-center justify-center p-4 bg-black">
                  {videoArray.length > 0 ? (
                    <video
                      src={videoArray[currentVideoIndex]}
                      controls
                      autoPlay
                      className="max-h-[calc(90vh-150px)] max-w-[85vw]"
                    />
                  ) : (
                    <div className="text-center text-white p-8">
                      <p>No videos available for this property.</p>
                    </div>
                  )}
                  
                  {videoArray.length > 1 && (
                    <>
                      <button
                        onClick={prevVideo}
                        className="absolute left-6 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                        aria-label="Previous video"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      
                      <button
                        onClick={nextVideo}
                        className="absolute right-6 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white dark:bg-gray-700 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                        aria-label="Next video"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  
                  {videoArray.length > 0 && (
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                      {currentVideoIndex + 1} / {videoArray.length}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Thumbnails section */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 overflow-x-auto">
              {mediaType === 'images' && images.length > 1 && (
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
              )}
              
              {mediaType === 'videos' && videoArray.length > 1 && (
                <div className="flex gap-2">
                  {videoArray.map((video, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentVideoIndex(index)}
                      className={cn(
                        "h-16 w-24 flex-shrink-0 rounded-md overflow-hidden border-2 bg-black",
                        currentVideoIndex === index ? "border-[#FF385C]" : "border-transparent"
                      )}
                    >
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-xs text-white">Video {index + 1}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PropertyGallery;
