import { useState } from 'react';
import { Link } from 'wouter';
import { Heart, Star, ChevronLeft, ChevronRight, Shield, Wifi, Car, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Property } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrency } from '@/context/CurrencyContext';

interface PropertyCardProps {
  property: Property;
  className?: string;
}

const PropertyCard = ({ property, className }: PropertyCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const { formatPrice } = useCurrency();
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (property.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (property.images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
    }
  };

  const rating = property.rating || 4.9;
  const reviewCount = property.reviewCount || 0;
  const isNewListing = !property.rating && reviewCount === 0;
  const isSuperhost = (property as any).isSuperhost !== false;

  const quickAmenities = [];
  if (property.amenities?.includes('Wifi') || property.amenities?.includes('wifi')) {
    quickAmenities.push({ icon: Wifi, label: 'Wifi' });
  }
  if (property.amenities?.includes('Parking') || property.amenities?.includes('parking')) {
    quickAmenities.push({ icon: Car, label: 'Parking' });
  }
  if (property.amenities?.includes('AC') || property.amenities?.includes('Air conditioning')) {
    quickAmenities.push({ icon: Snowflake, label: 'AC' });
  }

  return (
    <Link 
      href={`/property/${property.id}`} 
      className={cn(
        "group rounded-xl overflow-hidden block transition-all duration-300",
        "hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-gray-900/50",
        "transform hover:-translate-y-1",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-property-${property.id}`}
    >
        <div className="relative">
          <div className="aspect-[4/3] bg-gray-200 dark:bg-gray-800 overflow-hidden rounded-xl">
            <img 
              src={property.images[currentImageIndex]} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
              alt={property.title}
              loading="lazy"
              decoding="async"
            />
          </div>

          {property.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-amber-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                aria-label="View previous image"
                data-testid={`btn-prev-image-${property.id}`}
              >
                <ChevronLeft className="w-5 h-5 text-gray-800" />
              </button>
              <button
                onClick={nextImage}
                className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-amber-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                aria-label="View next image"
                data-testid={`btn-next-image-${property.id}`}
              >
                <ChevronRight className="w-5 h-5 text-gray-800" />
              </button>
            </>
          )}

          {property.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {property.images.slice(0, 5).map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "w-1.5 h-1.5 rounded-full transition-all",
                    idx === currentImageIndex 
                      ? "bg-white w-2.5" 
                      : "bg-white/60"
                  )}
                />
              ))}
              {property.images.length > 5 && (
                <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
              )}
            </div>
          )}

          <button 
            className={cn(
              "absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full transition-all",
              isFavorite 
                ? "text-rose-500" 
                : "text-white hover:text-rose-500"
            )}
            onClick={toggleFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            data-testid={`btn-favorite-${property.id}`}
          >
            <Heart 
              className={cn(
                "h-6 w-6 drop-shadow-md transition-transform",
                isFavorite ? "scale-110" : "group-hover:scale-110"
              )} 
              fill={isFavorite ? "currentColor" : "none"} 
              strokeWidth={2}
            />
          </button>

          {isSuperhost && (
            <div className="absolute top-3 left-3 bg-white dark:bg-gray-800 px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-md">
              <Shield className="w-3 h-3 text-amber-500" />
              <span className="text-gray-800 dark:text-white">Superhost</span>
            </div>
          )}

          {isNewListing && !isSuperhost && (
            <div className="absolute top-3 left-3 bg-white dark:bg-gray-800 px-2.5 py-1 rounded-full text-xs font-medium shadow-md">
              <span className="text-gray-800 dark:text-white">New</span>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1" data-testid={`text-title-${property.id}`}>
              {property.title}
            </h3>
            <div className="flex items-center gap-1 flex-shrink-0" aria-label={`Rating: ${rating.toFixed(1)} out of 5${reviewCount > 0 ? `, ${reviewCount} reviews` : ''}`}>
              <Star className="h-4 w-4 fill-current text-gray-900 dark:text-white" aria-hidden="true" />
              <span className="text-sm font-medium text-gray-900 dark:text-white" data-testid={`text-rating-${property.id}`}>
                {rating.toFixed(1)}
              </span>
              {reviewCount > 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  ({reviewCount})
                </span>
              )}
            </div>
          </div>

          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 line-clamp-1">
            {property.location}
          </p>

          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {property.propertyType 
              ? property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)
              : (property.bedrooms > 1 ? 'Villa' : 'Apartment')
            } · {property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'} · {property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}
          </p>

          {quickAmenities.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              {quickAmenities.slice(0, 3).map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                  <amenity.icon className="w-3.5 h-3.5" />
                  <span className="text-xs">{amenity.label}</span>
                </div>
              ))}
            </div>
          )}

          <p className="mt-3">
            <span className="font-semibold text-gray-900 dark:text-white text-lg" data-testid={`text-price-${property.id}`}>
              {formatPrice(property.price)}
            </span>
            <span className="text-gray-500 dark:text-gray-400"> / night</span>
          </p>
        </div>
    </Link>
  );
};

export const PropertyCardSkeleton = () => {
  return (
    <div className="rounded-xl overflow-hidden">
      <div className="relative">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start gap-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-4 w-2/3 mt-2" />
        <Skeleton className="h-4 w-1/2 mt-1" />
        <Skeleton className="h-3 w-1/3 mt-2" />
        <Skeleton className="h-6 w-1/4 mt-3" />
      </div>
    </div>
  );
};

export default PropertyCard;
