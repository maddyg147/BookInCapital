import { useState } from 'react';
import { Link } from 'wouter';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Property } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';

interface PropertyCardProps {
  property: Property;
  className?: string;
}

const PropertyCard = ({ property, className }: PropertyCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <Link href={`/property/${property.id}`} className={cn("rounded-xl overflow-hidden hover:shadow-lg transition-shadow block", className)}>
        <div className="relative">
          {/* Property Image */}
          <div className="aspect-[3/2] bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <img 
              src={property.images[0]} 
              className="w-full h-full object-cover" 
              alt={property.title}
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          </div>

          {/* Favorite Button */}
          <button 
            className={`absolute top-3 right-3 ${isFavorite ? 'text-primary-DEFAULT' : 'text-white'} hover:text-primary-DEFAULT transition`}
            onClick={toggleFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className="h-6 w-6" fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="p-4 space-y-2">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-gray-700 dark:text-white group-hover:text-[#FF385C] transition-colors duration-200">{property.title}</h3>
            <div className="flex items-center opacity-80 group-hover:opacity-100 transition-opacity duration-200">
              <svg className="h-4 w-4 text-yellow-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
              <span className="ml-1 text-sm font-medium">{property.rating || '4.9'}</span>
            </div>
          </div>
          <div className="flex items-center mt-1">
            {property.showLogo ? (
              <div className="h-5 w-5 mr-2">
                <img 
                  src="/images/logo.png" 
                  alt="Book In Capital Logo" 
                  className="h-full w-full object-contain"
                />
              </div>
            ) : null}
            <p className="text-gray-500 dark:text-gray-400 text-sm">Hosted by Book In Capital</p>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {property.propertyType 
              ? property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)
              : (property.bedrooms > 1 ? 'Villa' : 'Apartment')
            } · {property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
          </p>
          <div className="flex items-baseline space-x-1 pt-1">
            <span className="font-semibold text-gray-700 dark:text-white text-lg">${property.price}</span>
            <span className="text-gray-500 dark:text-gray-400 text-sm">night</span>
          </div>
        </div>
    </Link>
  );
};

export const PropertyCardSkeleton = () => {
  return (
    <div className="rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <Skeleton className="aspect-[3/2] w-full" />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-10" />
        </div>
        <Skeleton className="h-4 w-1/2 mt-2" />
        <Skeleton className="h-4 w-1/3 mt-2" />
        <Skeleton className="h-5 w-1/4 mt-3" />
      </div>
    </div>
  );
};

export default PropertyCard;
