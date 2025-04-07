import { useState, useEffect, useRef } from 'react';
import { useSearch } from '@/context/SearchContext';
import { format } from 'date-fns';
import { Search, MapPin } from 'lucide-react';

interface SearchBarProps {
  mobile?: boolean;
}

// Limited list for quick dropdown in header
const QUICK_LOCATIONS = [
  'New York, NY, USA',
  'Los Angeles, CA, USA',
  'San Francisco, CA, USA',
  'Islamabad, Pakistan',
  'London, UK',
  'Paris, France',
  'Tokyo, Japan'
];

const SearchBar = ({ mobile = false }: SearchBarProps) => {
  const { 
    location, 
    checkIn, 
    checkOut, 
    guests, 
    openSearchModal,
    setLocation,
    applySearch
  } = useSearch();
  
  const [showQuickLocations, setShowQuickLocations] = useState(false);
  const quickLocationRef = useRef<HTMLDivElement>(null);
  
  // Handle clicks outside the quick locations dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (quickLocationRef.current && !quickLocationRef.current.contains(event.target as Node)) {
        setShowQuickLocations(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const formatDateShort = (date: Date | null) => {
    if (!date) return '';
    return format(date, 'MMM d');
  };
  
  const getDateRangeText = () => {
    if (!checkIn && !checkOut) return 'Any week';
    if (checkIn && !checkOut) return formatDateShort(checkIn);
    return `${formatDateShort(checkIn)} - ${formatDateShort(checkOut)}`;
  };
  
  const getGuestsText = () => {
    if (guests === 1) return '1 guest';
    return `${guests} guests`;
  };

  if (mobile) {
    return (
      <div className="relative">
        <button 
          className="w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition"
          onClick={() => setShowQuickLocations(!showQuickLocations)}
        >
          <Search className="h-4 w-4 text-gray-800 dark:text-gray-200 mr-3" />
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium">Where to?</span>
            <div className="flex flex-wrap text-xs text-gray-500 dark:text-gray-400">
              <span>{location === 'Anywhere' ? 'Anywhere' : location}</span>
              <span className="mx-1">·</span>
              <span>{getDateRangeText()}</span>
              <span className="mx-1">·</span>
              <span>{getGuestsText()}</span>
            </div>
          </div>
        </button>
        
        {/* Mobile Quick Locations Dropdown */}
        {showQuickLocations && (
          <div 
            ref={quickLocationRef}
            className="absolute z-10 left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-[70vh] overflow-y-auto"
          >
            <div className="p-4">
              <h3 className="text-base font-medium mb-3">Popular Destinations</h3>
              <div className="space-y-2">
                {QUICK_LOCATIONS.map((loc, index) => (
                  <div 
                    key={index}
                    className="flex items-center px-2 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
                    onClick={() => {
                      setLocation(loc);
                      setShowQuickLocations(false);
                      applySearch();
                    }}
                  >
                    <MapPin className="h-5 w-5 mr-3 text-gray-500" />
                    <span className="text-sm">{loc}</span>
                  </div>
                ))}
                <div 
                  className="flex items-center justify-center px-2 py-3 mt-2 border-t border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
                  onClick={() => {
                    openSearchModal('location');
                    setShowQuickLocations(false);
                  }}
                >
                  <Search className="h-5 w-5 mr-3 text-gray-500" />
                  <span className="text-sm font-medium">Advanced search options</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center h-12 border border-gray-200 dark:border-gray-700 rounded-full shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
        <div className="relative">
          <button 
            className="h-full px-4 rounded-l-full font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors truncate max-w-[120px]"
            onClick={() => setShowQuickLocations(!showQuickLocations)}
          >
            {location}
          </button>
          
          {/* Quick Locations Dropdown */}
          {showQuickLocations && (
            <div 
              ref={quickLocationRef}
              className="absolute z-10 left-0 mt-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto"
            >
              <div className="p-2">
                <h3 className="text-sm font-medium mb-2 px-2">Quick Destinations</h3>
                {QUICK_LOCATIONS.map((loc, index) => (
                  <div 
                    key={index}
                    className="flex items-center px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
                    onClick={() => {
                      setLocation(loc);
                      setShowQuickLocations(false);
                      applySearch();
                    }}
                  >
                    <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-sm">{loc}</span>
                  </div>
                ))}
                <div 
                  className="flex items-center justify-center px-2 py-2 mt-1 border-t border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
                  onClick={() => {
                    openSearchModal('location');
                    setShowQuickLocations(false);
                  }}
                >
                  <Search className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-sm font-medium">More search options</span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <button 
          className="h-full px-4 font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors whitespace-nowrap"
          onClick={() => openSearchModal('dates')}
        >
          {getDateRangeText()}
        </button>
        <button 
          className="h-full pl-4 pr-2 rounded-r-full flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          onClick={() => openSearchModal('guests')}
        >
          <span className="text-sm text-gray-500 dark:text-gray-400 font-normal whitespace-nowrap">
            {getGuestsText()}
          </span>
          <div 
            className="ml-2 bg-[#FF385C] p-2 rounded-full text-white cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              applySearch();
            }}
          >
            <Search className="h-4 w-4" />
          </div>
        </button>
      </div>
    </div>
  );
};

export default SearchBar;