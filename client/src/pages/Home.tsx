import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Property } from '@shared/schema';
import CategoryFilter from '@/components/home/CategoryFilter';
import PropertyCard, { PropertyCardSkeleton } from '@/components/home/PropertyCard';
import { PropertyGridSkeleton } from '@/components/ui/loading-skeleton';
import { Button } from '@/components/ui/button';
import { AlertTriangle, X } from 'lucide-react';
import { useSearch } from '@/context/SearchContext';

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(12); // Number of properties to display initially
  const { location, checkIn, checkOut, guests } = useSearch();

  const { data: properties, isLoading, error } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
    staleTime: 2 * 60 * 1000, // 2 minutes cache for home page
  });

  // Apply all filters: category, location, dates, and guests
  const filteredProperties = properties ? properties.filter(property => {
    // Filter by category if selected
    const matchesCategory = !selectedCategory || 
      (property.categories?.some(cat => 
        cat.toLowerCase() === selectedCategory.toLowerCase()
      ));
    
    // Filter by location if specified
    const matchesLocation = location === 'Anywhere' || 
      property.location.toLowerCase().includes(location.toLowerCase());
    
    // Filter by capacity (guests)
    const matchesGuests = property.maxGuests >= guests;
    
    // For date filtering, we would need booking data to check availability
    // For now, we'll just filter by the other criteria
    
    return matchesCategory && matchesLocation && matchesGuests;
  }) : [];

  const showMoreProperties = () => {
    setVisibleCount(prevCount => prevCount + 12);
  };

  // Format date as string if available
  const formatDateString = (date: Date | null) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: 'numeric' 
    }).format(date);
  };

  // Get additional search methods for clearing filters
  const { clearLocation, clearDates, clearGuests } = useSearch();

  // Create search summary if filters are applied
  const hasFilters = location !== 'Anywhere' || guests > 1 || checkIn !== null || checkOut !== null;
  const searchSummary = hasFilters ? (
    <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
      <span className="font-medium">Filters applied:</span>
      {location !== 'Anywhere' && (
        <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full flex items-center gap-1">
          {location}
          <button 
            onClick={clearLocation}
            className="ml-1 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            aria-label="Clear location filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
      {(checkIn || checkOut) && (
        <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full flex items-center gap-1">
          {checkIn ? `Check-in: ${formatDateString(checkIn)}` : ''} 
          {checkIn && checkOut ? ' - ' : ''}
          {checkOut ? `Check-out: ${formatDateString(checkOut)}` : ''}
          <button 
            onClick={clearDates}
            className="ml-1 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            aria-label="Clear dates filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
      {guests > 1 && (
        <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full flex items-center gap-1">
          {guests} guests
          <button 
            onClick={clearGuests}
            className="ml-1 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            aria-label="Clear guests filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
    </div>
  ) : null;

  return (
    <div className="min-h-screen">
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-8 py-8">
        {searchSummary}
        {error ? (
          <div className="text-center py-12">
            <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Failed to load properties</h3>
            <p className="text-gray-500 dark:text-gray-400">
              There was an error loading available properties. Please try again later.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 mb-8">
              {isLoading ? (
                // Show skeletons while loading
                Array(8).fill(0).map((_, index) => (
                  <PropertyCardSkeleton key={index} />
                ))
              ) : filteredProperties && filteredProperties.length > 0 ? (
                // Show filtered properties
                filteredProperties
                  .slice(0, visibleCount)
                  .map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))
              ) : (
                // No properties found
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    {selectedCategory && !hasFilters
                      ? `No properties found in "${selectedCategory}" category.` 
                      : hasFilters
                        ? "No properties match your search criteria. Try adjusting your filters."
                        : "No properties available right now."}
                  </p>
                </div>
              )}
            </div>

            {/* Show more button if there are more properties to display */}
            {filteredProperties && visibleCount < filteredProperties.length && (
              <div className="flex justify-center my-10">
                <Button 
                  onClick={showMoreProperties} 
                  className="bg-[#FF385C] hover:bg-[#E31C5F] text-white font-medium py-3 px-6 rounded-lg transition"
                >
                  Show more properties
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
