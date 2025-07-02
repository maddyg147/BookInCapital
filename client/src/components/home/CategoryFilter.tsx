import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';

interface CategoryFilterProps {
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
}

const CategoryFilter = ({ selectedCategory, onSelectCategory }: CategoryFilterProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftShadow, setShowLeftShadow] = useState(false);
  const [showRightShadow, setShowRightShadow] = useState(true);

  const { data: categories, isLoading, error } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 10 * 60 * 1000, // 10 minutes cache
  });

  // Handle scroll shadows
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftShadow(scrollLeft > 20);
      setShowRightShadow(scrollLeft < scrollWidth - clientWidth - 20);
    }
  };

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      handleScroll(); // Initial check
      
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, []);

  if (error) {
    return <div className="py-5 text-center text-gray-500">Failed to load categories</div>;
  }

  return (
    <div className="border-b border-gray-200 dark:border-gray-800 pt-6 pb-4">
      <div className="content-wrapper">
        <div className="relative flex items-center justify-between">
          {/* Left shadow gradient */}
          {showLeftShadow && (
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-white dark:from-gray-900 to-transparent z-10"></div>
          )}
          
          <div 
            ref={scrollContainerRef}
            className="flex space-x-8 overflow-x-auto scrollbar-hide py-2 flex-1 px-1"
          >
            {isLoading ? (
              // Skeleton loading state
              Array(8).fill(0).map((_, index) => (
                <div key={index} className="flex flex-col items-center min-w-[72px] space-y-2">
                  <Skeleton className="h-7 w-7 rounded-full" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))
            ) : (
              // Categories
              categories?.map((category) => (
                <button
                  key={category.id}
                  className={`flex flex-col items-center min-w-[72px] space-y-2 category-item ${
                    selectedCategory === category.name.toLowerCase() 
                      ? 'opacity-100 border-b-2 border-black dark:border-white pb-2' 
                      : ''
                  }`}
                  onClick={() => onSelectCategory(
                    selectedCategory === category.name.toLowerCase() ? null : category.name.toLowerCase()
                  )}
                >
                  <div className="category-icon flex items-center justify-center h-7 w-7 relative">
                    <img 
                      src={category.icon} 
                      className={`h-5 w-5 transition-transform duration-300 ${
                        selectedCategory === category.name.toLowerCase() ? 'scale-110' : 'group-hover:scale-110'
                      }`} 
                      alt={category.name} 
                    />
                    {selectedCategory === category.name.toLowerCase() && (
                      <div className="absolute inset-0 bg-[#e5c100]/10 rounded-full animate-pulse" />
                    )}
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                    selectedCategory === category.name.toLowerCase() ? 'font-semibold' : ''
                  }`}>
                    {category.name}
                  </span>
                </button>
              ))
            )}
          </div>
          
          {/* Right shadow gradient */}
          {showRightShadow && (
            <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white dark:from-gray-900 to-transparent z-10"></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryFilter;
