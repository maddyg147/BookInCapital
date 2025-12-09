import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Property } from '@shared/schema';
import HeroSection from '@/components/home/HeroSection';
import CategoryFilter from '@/components/home/CategoryFilter';
import PropertyCard, { PropertyCardSkeleton } from '@/components/home/PropertyCard';
import FiltersPanel, { FilterState } from '@/components/home/FiltersPanel';
import { PropertyGridSkeleton } from '@/components/ui/loading-skeleton';
import { Button } from '@/components/ui/button';
import { AlertTriangle, X, SlidersHorizontal } from 'lucide-react';
import { useSearch } from '@/context/SearchContext';

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterState | null>(null);
  const { location, checkIn, checkOut, guests } = useSearch();

  const { data: properties, isLoading, error } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
    staleTime: 2 * 60 * 1000, // 2 minutes cache for home page
  });

  const handleApplyFilters = (filters: FilterState) => {
    setActiveFilters(filters);
  };

  // Apply all filters: category, location, dates, guests, and advanced filters
  const filteredProperties = properties ? properties.filter(property => {
    const matchesCategory = !selectedCategory || 
      (property.categories?.some(cat => 
        cat.toLowerCase() === selectedCategory.toLowerCase()
      ));
    
    const matchesLocation = location === 'Anywhere' || 
      property.location.toLowerCase().includes(location.toLowerCase());
    
    const matchesGuests = property.maxGuests >= guests;
    
    // Advanced filters
    if (activeFilters) {
      const matchesPrice = property.price >= activeFilters.priceRange[0] && 
                          property.price <= activeFilters.priceRange[1];
      
      const matchesBedrooms = activeFilters.bedrooms === null || 
                             property.bedrooms >= activeFilters.bedrooms;
      
      const matchesBathrooms = activeFilters.bathrooms === null || 
                              property.bathrooms >= activeFilters.bathrooms;
      
      const matchesPropertyType = activeFilters.propertyTypes.length === 0 ||
                                 activeFilters.propertyTypes.includes(property.propertyType?.toLowerCase() || '');
      
      // Check amenities filter
      const matchesAmenities = activeFilters.amenities.length === 0 ||
                              activeFilters.amenities.every(amenity => 
                                property.amenities?.some(a => 
                                  a.toLowerCase().includes(amenity.toLowerCase())
                                )
                              );
      
      // Check instant book filter (if property has instantBook field, use it; otherwise assume true)
      const matchesInstantBook = !activeFilters.instantBook || 
                                (property as any).instantBook !== false;
      
      if (!matchesPrice || !matchesBedrooms || !matchesBathrooms || !matchesPropertyType || !matchesAmenities || !matchesInstantBook) {
        return false;
      }
    }
    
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
      <HeroSection />
      
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {selectedCategory 
                ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Properties`
                : 'Explore All Properties'
              }
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {filteredProperties?.length || 0} properties available
            </p>
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2"
            onClick={() => setShowFilters(!showFilters)}
            data-testid="btn-toggle-filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </Button>
        </div>

        {searchSummary}
        {error ? (
          <div className="text-center py-12">
            <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Failed to load properties</h3>
            <p className="text-gray-500 dark:text-gray-400">
              There was an error loading available properties. Please try again later.
            </p>
          </div>
        ) : isLoading ? (
          <PropertyGridSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 mb-8">
              {filteredProperties && filteredProperties.length > 0 ? (
                filteredProperties
                  .slice(0, visibleCount)
                  .map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <h3 className="text-xl font-semibold mb-2">No properties found</h3>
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

            {filteredProperties && visibleCount < filteredProperties.length && (
              <div className="flex justify-center my-10">
                <Button 
                  onClick={showMoreProperties} 
                  className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 text-white font-semibold py-3 px-8 rounded-full shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all"
                  data-testid="btn-show-more"
                >
                  Show more properties
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <FiltersPanel 
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleApplyFilters}
      />
    </div>
  );
};

export default Home;
