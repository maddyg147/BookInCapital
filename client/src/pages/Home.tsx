import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Property } from '@shared/schema';
import CategoryFilter from '@/components/home/CategoryFilter';
import PropertyCard, { PropertyCardSkeleton } from '@/components/home/PropertyCard';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(8); // Number of properties to display initially

  const { data: properties, isLoading, error } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
  });

  // Filter properties by selected category if needed
  const filteredProperties = selectedCategory && properties 
    ? properties.filter(property => 
        property.categories?.some(cat => 
          cat.toLowerCase() === selectedCategory.toLowerCase()
        )
      ) 
    : properties;

  const showMoreProperties = () => {
    setVisibleCount(prevCount => prevCount + 8);
  };

  return (
    <div className="min-h-screen">
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-8 py-8">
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
                    {selectedCategory 
                      ? `No properties found in "${selectedCategory}" category.` 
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
