import { useState, useEffect, useRef } from 'react';
import { useSearch } from '@/context/SearchContext';
import { format } from 'date-fns';
import { Search, MapPin } from 'lucide-react';

// iOS specific style fix
const iosButtonFix = {
  WebkitTapHighlightColor: 'rgba(0,0,0,0)',
  WebkitTouchCallout: 'none',
  WebkitUserSelect: 'none',
  userSelect: 'none',
  outline: 'none',
  transform: 'translateZ(0)'  // Hardware acceleration
};

interface SearchBarProps {
  mobile?: boolean;
}

// Extended list of locations with more details - matching SearchModal
const QUICK_LOCATIONS = [
  'New York, NY, USA',
  'Los Angeles, CA, USA',
  'San Francisco, CA, USA',
  'Miami, FL, USA',
  'Chicago, IL, USA',
  'Austin, TX, USA',
  'Seattle, WA, USA',
  'Boston, MA, USA',
  'Denver, CO, USA',
  'Portland, OR, USA',
  'Washington, DC, USA',
  'Atlanta, GA, USA',
  'Dallas, TX, USA',
  'Houston, TX, USA',
  'Phoenix, AZ, USA',
  'San Diego, CA, USA',
  'Las Vegas, NV, USA',
  'New Orleans, LA, USA',
  'Nashville, TN, USA',
  'Philadelphia, PA, USA',
  'Islamabad, Pakistan',
  'London, UK',
  'Paris, France',
  'Tokyo, Japan',
  'Sydney, Australia',
  'Dubai, UAE',
  'Toronto, Canada',
  'Mexico City, Mexico',
  'Berlin, Germany',
  'Amsterdam, Netherlands'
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
  const [searchInput, setSearchInput] = useState('');
  const quickLocationRef = useRef<HTMLDivElement>(null);
  
  // Filter locations based on search input
  const filteredLocations = searchInput.trim() !== '' 
    ? QUICK_LOCATIONS.filter(loc => 
        loc.toLowerCase().includes(searchInput.toLowerCase())
      )
    : QUICK_LOCATIONS;
  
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
          className="search-button w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition"
          onClick={(e) => {
            e.preventDefault();
            setShowQuickLocations(!showQuickLocations);
          }}
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <Search className="h-4 w-4 text-gray-800 dark:text-gray-200 mr-3" />
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium text-black dark:text-white">Where to?</span>
            <div className="flex flex-wrap text-xs text-black dark:text-white">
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
              <div className="relative mb-4">
                <MapPin className="h-5 w-5 absolute left-3 top-3 text-gray-500" />
                <input
                  type="text"
                  placeholder="Where do you want to go?"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 text-base border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] dark:bg-gray-700 dark:text-white"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchInput) {
                      setLocation(searchInput);
                      setShowQuickLocations(false);
                      applySearch();
                    }
                  }}
                  autoFocus
                />
              </div>
              
              <h3 className="text-sm text-gray-500 font-medium mb-2">Suggestions</h3>
              <div className="space-y-2">
                {filteredLocations.map((loc, index) => (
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
            className="search-button h-full px-4 rounded-l-full font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors truncate max-w-[120px] text-black dark:text-white"
            onClick={(e) => {
              e.preventDefault();
              setShowQuickLocations(!showQuickLocations);
            }}
            style={{ WebkitTapHighlightColor: 'transparent' }}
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
                <div className="relative mb-3">
                  <MapPin className="h-4 w-4 absolute left-3 top-2.5 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search location..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FF385C] dark:bg-gray-700 dark:text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchInput) {
                        setLocation(searchInput);
                        setShowQuickLocations(false);
                        applySearch();
                      }
                    }}
                  />
                </div>
                
                <h3 className="text-xs text-gray-500 mb-2 px-2">Suggestions</h3>
                {filteredLocations.map((loc, index) => (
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
          className="search-button h-full px-4 font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors whitespace-nowrap text-black dark:text-white"
          onClick={(e) => {
            e.preventDefault();
            openSearchModal('dates');
          }}
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          {getDateRangeText()}
        </button>
        <button 
          className="search-button h-full pl-4 pr-2 rounded-r-full flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-black dark:text-white"
          onClick={(e) => {
            e.preventDefault();
            openSearchModal('guests');
          }}
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <span className="text-sm font-normal whitespace-nowrap">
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