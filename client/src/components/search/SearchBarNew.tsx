import { useState, useEffect, useRef } from 'react';
import { useSearch } from '@/context/SearchContext';
import { format } from 'date-fns';
import { Search, MapPin } from 'lucide-react';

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

const SearchBarNew = ({ mobile = false }: SearchBarProps) => {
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
  
  // Track hover states for all 3 buttons
  const [hoverAnywhere, setHoverAnywhere] = useState(false);
  const [hoverDates, setHoverDates] = useState(false);
  const [hoverGuests, setHoverGuests] = useState(false);
  
  // Track dark mode
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Initialize dark mode and set up listener
  useEffect(() => {
    // Initial check
    setIsDarkMode(document.documentElement.classList.contains('dark'));
    
    // Set up listener for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDarkMode(document.documentElement.classList.contains('dark'));
        }
      });
    });
    
    observer.observe(document.documentElement, { attributes: true });
    
    return () => {
      observer.disconnect();
    };
  }, []);
  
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
  
  // Formatting helpers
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

  // Define inline styles for precise control
  const styles = {
    container: {
      display: 'flex',
      height: '48px',
      borderRadius: '9999px',
      border: `1px solid ${isDarkMode ? '#444444' : '#dddddd'}`,
      backgroundColor: isDarkMode ? '#2d2d2d' : '#ffffff',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.05)',
      overflow: 'hidden',
    },
    button: {
      base: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '0 16px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        color: isDarkMode ? '#ffffff' : '#222222',
        fontSize: '14px',
        fontWeight: 500,
      },
      anywhere: {
        borderTopLeftRadius: '9999px',
        borderBottomLeftRadius: '9999px',
        borderRight: `1px solid ${isDarkMode ? '#444444' : '#dddddd'}`,
        maxWidth: '120px',
        paddingLeft: '20px',
        textAlign: 'left' as const,
        justifyContent: 'flex-start',
        background: hoverAnywhere ? (isDarkMode ? '#444444' : '#f7f7f7') : 'transparent',
      },
      dates: {
        borderRight: `1px solid ${isDarkMode ? '#444444' : '#dddddd'}`,
        background: hoverDates ? (isDarkMode ? '#444444' : '#f7f7f7') : 'transparent',
      },
      guests: {
        borderTopRightRadius: '9999px',
        borderBottomRightRadius: '9999px',
        paddingRight: '12px',
        background: hoverGuests ? (isDarkMode ? '#444444' : '#f7f7f7') : 'transparent',
      },
    },
    searchIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: '8px',
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      background: '#FF385C',
      color: 'white',
    }
  };

  // Mobile version
  if (mobile) {
    return (
      <div className="relative">
        <button 
          className="w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            setShowQuickLocations(!showQuickLocations);
          }}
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

  // Desktop version with inline styles
  return (
    <div className="relative">
      <div style={styles.container}>
        <div className="relative">
          <button 
            style={{...styles.button.base, ...styles.button.anywhere}}
            onMouseEnter={() => setHoverAnywhere(true)}
            onMouseLeave={() => setHoverAnywhere(false)}
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              setShowQuickLocations(!showQuickLocations);
            }}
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
          style={{...styles.button.base, ...styles.button.dates}}
          onMouseEnter={() => setHoverDates(true)}
          onMouseLeave={() => setHoverDates(false)}
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            openSearchModal('dates');
          }}
        >
          {getDateRangeText()}
        </button>
        
        <button 
          style={{...styles.button.base, ...styles.button.guests}}
          onMouseEnter={() => setHoverGuests(true)}
          onMouseLeave={() => setHoverGuests(false)}
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            openSearchModal('guests');
          }}
        >
          <span style={{ whiteSpace: 'nowrap', fontSize: '14px' }}>
            {getGuestsText()}
          </span>
          <div 
            style={styles.searchIcon}
            onClick={(e: React.MouseEvent) => {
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

export default SearchBarNew;