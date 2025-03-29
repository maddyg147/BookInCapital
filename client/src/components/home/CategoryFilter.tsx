import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';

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
  });

  // Sample category data for initial development
  const fallbackCategories = [
    { id: 1, name: 'OMG!', icon: 'https://a0.muscache.com/pictures/c5a4f6fc-c92c-4ae8-87dd-57f1ff1b89a6.jpg', active: true },
    { id: 2, name: 'Amazing views', icon: 'https://a0.muscache.com/pictures/3b1eb541-46d9-4bef-abc4-c37d77e3c21b.jpg', active: true },
    { id: 3, name: 'Tiny homes', icon: 'https://a0.muscache.com/pictures/c0a24c04-ce1f-490c-833f-987613930eca.jpg', active: true },
    { id: 4, name: 'Cabins', icon: 'https://a0.muscache.com/pictures/732edad8-3ae0-49a8-a451-29a8010dcc0c.jpg', active: true },
    { id: 5, name: 'Lakefront', icon: 'https://a0.muscache.com/pictures/677a041d-7264-4c45-bb72-52bff21eb6e8.jpg', active: true },
    { id: 6, name: 'Islands', icon: 'https://a0.muscache.com/pictures/8e507f16-4943-4be9-b707-59bd38d56309.jpg', active: true },
    { id: 7, name: 'Beach', icon: 'https://a0.muscache.com/pictures/10ce1091-c854-40f3-a2fb-defc2995bcaf.jpg', active: true },
    { id: 8, name: 'Design', icon: 'https://a0.muscache.com/pictures/50861fca-582c-4bcc-89d3-857fb7ca6528.jpg', active: true },
    { id: 9, name: 'Arctic', icon: 'https://a0.muscache.com/pictures/8b44f770-7156-4c7b-b4d3-d92549c8652f.jpg', active: true },
    { id: 10, name: 'B&Bs', icon: 'https://a0.muscache.com/pictures/5ed8f7c7-2e1f-43a8-9a39-4edfc81a3325.jpg', active: true },
    { id: 11, name: 'Countryside', icon: 'https://a0.muscache.com/pictures/6ad4bd95-f086-437d-97e3-14d12155ddfe.jpg', active: true },
  ];

  const displayCategories = categories || fallbackCategories;
  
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
    <div className="border-b border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4">
        <div className="relative">
          <div 
            ref={scrollContainerRef}
            className={`flex space-x-8 overflow-x-auto scrollbar-hide py-5 ${showLeftShadow || showRightShadow ? 'carousel-fade-edge' : ''}`}
          >
            {isLoading ? (
              // Skeleton loading state
              Array(8).fill(0).map((_, index) => (
                <div key={index} className="flex flex-col items-center min-w-[56px] space-y-2">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))
            ) : (
              // Categories
              displayCategories.map((category) => (
                <button
                  key={category.id}
                  className={`flex flex-col items-center min-w-[56px] space-y-2 ${
                    selectedCategory === category.name.toLowerCase() 
                      ? 'border-b-2 border-black dark:border-white pb-2 opacity-100' 
                      : 'opacity-70 hover:opacity-100 transition'
                  }`}
                  onClick={() => onSelectCategory(
                    selectedCategory === category.name.toLowerCase() ? null : category.name.toLowerCase()
                  )}
                >
                  <img src={category.icon} className="h-6 w-6" alt={category.name} />
                  <span className="text-xs font-medium">{category.name}</span>
                </button>
              ))
            )}
          </div>
          
          {/* Filter button */}
          <div className="hidden md:block absolute right-0 top-1/2 transform -translate-y-1/2">
            <Button variant="outline" className="flex items-center space-x-2 rounded-xl px-4 py-3">
              <SlidersHorizontal className="h-4 w-4" />
              <span className="text-sm font-medium">Filters</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryFilter;
