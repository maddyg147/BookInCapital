import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Property } from '@shared/schema';
import PropertyGallery from '@/components/property/PropertyGallery';
import PropertyDetailsComponent from '@/components/property/PropertyDetails';
import PropertyReviews from '@/components/property/PropertyReviews';
import PropertyMap from '@/components/property/PropertyMap';
import BookingForm from '@/components/property/BookingForm';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';
import { CurrencySwitcher } from '@/components/ui/CurrencySwitcher';

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const propertyId = id ? parseInt(id) : 0;

  const { data: property, isLoading, error, refetch } = useQuery<Property>({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !isNaN(propertyId),
    staleTime: 0, // Always consider data stale to force refetching
    gcTime: 1000, // Only cache data for 1 second (gcTime replaces cacheTime in TanStack Query v5)
    onSuccess: (data: Property) => {
      console.log("PropertyDetails page - property data loaded:", data);
      console.log("PropertyDetails page - propertyType:", data?.propertyType);
    }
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold mt-4 mb-2">{property.title}</h1>
        <div className="mt-4 mb-2">
          <CurrencySwitcher showExchangeInfo={true} />
        </div>
      </div>
      <PropertyGallery 
        images={property.images} 
        videos={property.videos || []} 
        title={property.title} 
      />
      
      <div className="flex flex-col md:flex-row gap-6 mt-0">
        <div className="flex-1 mt-0">
          <PropertyDetailsComponent property={property} />
          <PropertyReviews propertyId={property.id} />
          <PropertyMap property={property} />
        </div>
        <div className="md:w-80 flex-shrink-0 mb-12 mt-3">
          <div className="sticky top-24">
            <BookingForm property={property} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
