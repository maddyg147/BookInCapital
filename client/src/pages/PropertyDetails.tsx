import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Property } from '@shared/schema';
import PropertyGallery from '@/components/property/PropertyGallery';
import PropertyDetailsComponent from '@/components/property/PropertyDetails';
import PropertyReviews from '@/components/property/PropertyReviews';
import PropertyMap from '@/components/property/PropertyMap';
import BookingForm from '@/components/property/BookingForm';
import MobileBookingBar from '@/components/property/MobileBookingBar';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Star, Share, Heart, Shield, Award } from 'lucide-react';
import { CurrencySwitcher } from '@/components/ui/CurrencySwitcher';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const propertyId = id ? parseInt(id) : 0;
  const [isFavorite, setIsFavorite] = useState(false);

  const { data: property, isLoading, error, refetch } = useQuery<Property>({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !isNaN(propertyId),
    staleTime: 0,
    gcTime: 1000,
  });

  // Handle invalid property ID
  if (isNaN(propertyId)) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
        <h1 className="text-2xl font-bold mb-4">Invalid Property ID</h1>
        <p className="text-gray-600 dark:text-gray-400">
          The property ID you're trying to view is invalid.
        </p>
      </div>
    );
  }

  // Handle loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1">
            <Skeleton className="h-80 w-full rounded-xl" />
            <div className="mt-6 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
          <div className="md:w-80 flex-shrink-0">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // Handle error state
  if (error || !property) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
        <h1 className="text-2xl font-bold mb-4">Property Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400">
          We couldn't find the property you're looking for.
        </p>
      </div>
    );
  }

  const rating = property.rating || 4.9;
  const reviewCount = property.reviewCount || 0;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `Check out ${property.title} on Book In Capital`,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mt-4 mb-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-property-title">
            {property.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-current text-gray-900 dark:text-white" />
              <span className="font-medium">{rating.toFixed(1)}</span>
              {reviewCount > 0 && (
                <span className="text-gray-500 dark:text-gray-400">({reviewCount} reviews)</span>
              )}
            </div>
            <span className="text-gray-400">·</span>
            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
              <Shield className="w-4 h-4 text-amber-500" />
              <span>Superhost</span>
            </div>
            <span className="text-gray-400">·</span>
            <span className="text-gray-600 dark:text-gray-300 underline">{property.location}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex items-center gap-2"
            onClick={handleShare}
            data-testid="btn-share"
          >
            <Share className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`flex items-center gap-2 ${isFavorite ? 'text-rose-500' : ''}`}
            onClick={() => setIsFavorite(!isFavorite)}
            data-testid="btn-save"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{isFavorite ? 'Saved' : 'Save'}</span>
          </Button>
          <div className="hidden md:block">
            <CurrencySwitcher showExchangeInfo={true} />
          </div>
        </div>
      </div>

      <PropertyGallery 
        images={property.images} 
        videos={property.videos || []} 
        title={property.title} 
      />
      
      <div className="flex flex-col md:flex-row gap-6 mt-0">
        <div className="flex-1 mt-0">
          <div className="border-b border-gray-200 dark:border-gray-700 py-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-xl">
                BC
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Hosted by Book In Capital</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Superhost · 5 years hosting</span>
                </div>
              </div>
            </div>
          </div>
          
          <PropertyDetailsComponent property={property} />
          <PropertyReviews propertyId={property.id} />
          <PropertyMap property={property} />
        </div>
        <div className="hidden md:block md:w-80 flex-shrink-0 mb-12 mt-3">
          <div className="sticky top-24">
            <BookingForm property={property} />
          </div>
        </div>
      </div>
      
      <MobileBookingBar property={property} />
    </div>
  );
};

export default PropertyDetails;
