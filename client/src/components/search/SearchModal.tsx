import { useEffect, useState, useRef } from 'react';
import { format } from 'date-fns';
import { useSearch } from '@/context/SearchContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { 
  Minus, 
  Plus, 
  Search, 
  MapPin, 
  Calendar as CalendarIcon, 
  Users,
  Globe
} from 'lucide-react';

// Fix for marker icons in Leaflet with React
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Interface for location with coordinates
interface LocationWithCoords {
  name: string;
  coords: [number, number]; // [latitude, longitude]
}

// Extended list of locations with coordinates
const LOCATION_DATA: LocationWithCoords[] = [
  { name: 'New York, NY, USA', coords: [40.7128, -74.0060] },
  { name: 'Los Angeles, CA, USA', coords: [34.0522, -118.2437] },
  { name: 'San Francisco, CA, USA', coords: [37.7749, -122.4194] },
  { name: 'Miami, FL, USA', coords: [25.7617, -80.1918] },
  { name: 'Chicago, IL, USA', coords: [41.8781, -87.6298] },
  { name: 'Austin, TX, USA', coords: [30.2672, -97.7431] },
  { name: 'Seattle, WA, USA', coords: [47.6062, -122.3321] },
  { name: 'Boston, MA, USA', coords: [42.3601, -71.0589] },
  { name: 'Denver, CO, USA', coords: [39.7392, -104.9903] },
  { name: 'Portland, OR, USA', coords: [45.5051, -122.6750] },
  { name: 'Washington, DC, USA', coords: [38.9072, -77.0369] },
  { name: 'Atlanta, GA, USA', coords: [33.7490, -84.3880] },
  { name: 'Dallas, TX, USA', coords: [32.7767, -96.7970] },
  { name: 'Houston, TX, USA', coords: [29.7604, -95.3698] },
  { name: 'Phoenix, AZ, USA', coords: [33.4484, -112.0740] },
  { name: 'San Diego, CA, USA', coords: [32.7157, -117.1611] },
  { name: 'Las Vegas, NV, USA', coords: [36.1699, -115.1398] },
  { name: 'New Orleans, LA, USA', coords: [29.9511, -90.0715] },
  { name: 'Nashville, TN, USA', coords: [36.1627, -86.7816] },
  { name: 'Philadelphia, PA, USA', coords: [39.9526, -75.1652] },
  { name: 'Islamabad, Pakistan', coords: [33.6844, 73.0479] },
  { name: 'London, UK', coords: [51.5074, -0.1278] },
  { name: 'Paris, France', coords: [48.8566, 2.3522] },
  { name: 'Tokyo, Japan', coords: [35.6762, 139.6503] },
  { name: 'Sydney, Australia', coords: [-33.8688, 151.2093] },
  { name: 'Dubai, UAE', coords: [25.2048, 55.2708] },
  { name: 'Toronto, Canada', coords: [43.6532, -79.3832] },
  { name: 'Mexico City, Mexico', coords: [19.4326, -99.1332] },
  { name: 'Berlin, Germany', coords: [52.5200, 13.4050] },
  { name: 'Amsterdam, Netherlands', coords: [52.3676, 4.9041] }
];

// Extract just the location names for filtering
const LOCATIONS = LOCATION_DATA.map(loc => loc.name);

// Use for quick selection buttons
const POPULAR_LOCATIONS = [
  'New York, NY, USA',
  'Los Angeles, CA, USA',
  'San Francisco, CA, USA',
  'Miami, FL, USA',
  'Chicago, IL, USA',
  'Austin, TX, USA',
  'Islamabad, Pakistan',
  'London, UK'
];

const SearchModal = () => {
  const {
    location,
    checkIn,
    checkOut,
    guests,
    isSearchModalOpen,
    activeTab,
    setLocation,
    setCheckIn,
    setCheckOut,
    setGuests,
    closeSearchModal,
    setActiveTab,
    resetSearch,
    applySearch
  } = useSearch();

  // State to manage controlled tabs
  const [currentTab, setCurrentTab] = useState<string>(activeTab);
  
  // State for location search input
  const [searchInput, setSearchInput] = useState('');
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);
  
  // For controlling map view
  const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]); // Default center of the world
  const [mapZoom, setMapZoom] = useState(2); // Default zoom level to show the whole world
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  
  // Filter locations based on search input
  const filteredLocations = searchInput.trim() !== '' 
    ? LOCATIONS.filter(loc => 
        loc.toLowerCase().includes(searchInput.toLowerCase())
      )
    : [];

  // Update the currentTab when activeTab changes
  useEffect(() => {
    if (isSearchModalOpen) {
      setCurrentTab(activeTab);
      // Initialize search input with current location
      setSearchInput(location === 'Anywhere' ? '' : location);
    }
  }, [activeTab, isSearchModalOpen, location]);
  
  // Handle clicks outside of the suggestions dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowLocationSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleTabChange = (value: string) => {
    setCurrentTab(value);
    setActiveTab(value as 'location' | 'dates' | 'guests');
  };

  // Handle date selection logic
  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    // If no dates selected yet or both dates are selected, start a new selection
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(date);
      setCheckOut(null);
    } 
    // If only check-in is selected, set check-out date
    else if (checkIn && !checkOut && date > checkIn) {
      setCheckOut(date);
    } else {
      // If selected date is before existing check-in, make it the new check-in
      setCheckIn(date);
      setCheckOut(null);
    }
  };

  // Increment/decrement guests
  const incrementGuests = () => setGuests(guests + 1);
  const decrementGuests = () => setGuests(Math.max(guests - 1, 1));

  // Format date for display
  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return format(date, 'MMM d, yyyy');
  };

  // Get date range text
  const getDateRangeText = () => {
    if (!checkIn && !checkOut) return 'Any week';
    if (checkIn && !checkOut) return `From ${formatDate(checkIn)}`;
    return `${formatDate(checkIn)} - ${formatDate(checkOut)}`;
  };
  
  // Function to handle location selection from map
  const handleLocationSelect = (locationName: string) => {
    setLocation(locationName);
    setSearchInput(locationName);
    setSelectedMarker(locationName);
    
    // Find the location in our data
    const locationData = LOCATION_DATA.find(loc => loc.name === locationName);
    if (locationData) {
      // Update map center and zoom to focus on selected location
      setMapCenter(locationData.coords);
      setMapZoom(10); // Zoom in to show the location clearly
    }
  };
  
  // Custom component to update the map when center changes
  const MapUpdater = ({ center, zoom }: { center: [number, number], zoom: number }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center, zoom);
    }, [map, center, zoom]);
    return null;
  };

  return (
    <Dialog open={isSearchModalOpen} onOpenChange={closeSearchModal}>
      <DialogContent className="sm:max-w-[550px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-xl font-bold">Search</DialogTitle>
        </DialogHeader>

        <Tabs 
          value={currentTab} 
          onValueChange={handleTabChange}
          className="w-full"
        >
          <TabsList className="w-full h-auto p-1 mx-6 mt-5 grid grid-cols-3 bg-muted">
            <TabsTrigger value="location" className="py-2 rounded-lg">
              <MapPin className="h-4 w-4 mr-2" />
              Where
            </TabsTrigger>
            <TabsTrigger value="dates" className="py-2 rounded-lg">
              <CalendarIcon className="h-4 w-4 mr-2" />
              When
            </TabsTrigger>
            <TabsTrigger value="guests" className="py-2 rounded-lg">
              <Users className="h-4 w-4 mr-2" />
              Who
            </TabsTrigger>
          </TabsList>

          <TabsContent value="location" className="mt-3 p-6">
            <div className="space-y-4">
              <div className="relative">
                <MapPin className="h-5 w-5 absolute left-3 top-2.5 text-gray-500" />
                <Input 
                  placeholder="Search destinations"
                  value={searchInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchInput(value);
                    // Also update location value in real-time
                    setLocation(value || 'Anywhere');
                    setShowLocationSuggestions(value.trim() !== '');
                  }}
                  onFocus={() => {
                    if (searchInput.trim() !== '') {
                      setShowLocationSuggestions(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setShowLocationSuggestions(false);
                      applySearch();
                    }
                  }}
                  className="pl-10"
                />
                
                {/* Location Suggestions Dropdown */}
                {showLocationSuggestions && filteredLocations.length > 0 && (
                  <div 
                    ref={suggestionRef}
                    className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto"
                  >
                    {filteredLocations.map((loc, index) => (
                      <div 
                        key={index}
                        className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                        onClick={() => {
                          handleLocationSelect(loc);
                          setShowLocationSuggestions(false);
                        }}
                      >
                        <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                        <span>{loc}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* World Map */}
              <div className="mt-4">
                <h3 className="flex items-center font-medium mb-2">
                  <Globe className="h-4 w-4 mr-2 text-gray-500" />
                  Explore destinations worldwide
                </h3>
                <div className="h-[300px] overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 relative">
                  <MapContainer 
                    center={mapCenter} 
                    zoom={mapZoom} 
                    style={{ height: '100%', width: '100%' }}
                    attributionControl={false}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapUpdater center={mapCenter} zoom={mapZoom} />
                    
                    {LOCATION_DATA.map((loc) => (
                      <Marker
                        key={loc.name}
                        position={loc.coords}
                        icon={DefaultIcon}
                        eventHandlers={{
                          click: () => {
                            handleLocationSelect(loc.name);
                          }
                        }}
                      >
                        <Popup>
                          <div className="text-center">
                            <div className="font-medium">{loc.name}</div>
                            <button 
                              className="mt-1 text-xs text-blue-500 hover:underline"
                              onClick={() => {
                                handleLocationSelect(loc.name);
                              }}
                            >
                              Select this location
                            </button>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="font-medium mb-2">Popular destinations</h3>
                <div className="grid grid-cols-2 gap-2">
                  {POPULAR_LOCATIONS.map((loc) => (
                    <Button
                      key={loc}
                      variant="outline"
                      className="justify-start"
                      onClick={() => {
                        handleLocationSelect(loc);
                      }}
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      {loc}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dates" className="mt-3 p-6">
            <div className="space-y-4">
              <div className="flex justify-center">
                <Calendar
                  mode="range"
                  defaultMonth={checkIn || new Date()}
                  selected={{
                    from: checkIn || undefined,
                    to: checkOut || undefined
                  }}
                  onSelect={(range) => {
                    if (range) {
                      setCheckIn(range.from || null);
                      setCheckOut(range.to || null);
                      
                      // If the user has selected both dates, automatically move to the guests tab
                      if (range.from && range.to) {
                        // Use state update with callback to ensure we only attempt to switch tabs
                        // after the state has been updated
                        setTimeout(() => {
                          handleTabChange('guests');
                          
                          // Force close any open popovers/dialogs
                          const openElements = document.querySelectorAll('[data-state="open"]');
                          openElements.forEach(el => {
                            const closeButton = el.querySelector('[aria-label="Close"]');
                            if (closeButton instanceof HTMLElement) {
                              closeButton.click();
                            }
                          });
                          
                          // Use direct DOM manipulation to force-close any open popovers/dialogs
                          const radixPoppers = document.querySelectorAll('[data-radix-popper-content-wrapper]');
                          radixPoppers.forEach(popper => {
                            if (popper instanceof HTMLElement) {
                              popper.style.display = 'none';
                              popper.style.visibility = 'hidden';
                            }
                          });
                          
                          // Use escape key as a fallback method
                          document.dispatchEvent(new KeyboardEvent('keydown', {
                            key: 'Escape',
                            code: 'Escape',
                            keyCode: 27,
                            which: 27,
                            bubbles: true
                          }));
                        }, 10);
                      }
                    } else {
                      setCheckIn(null);
                      setCheckOut(null);
                    }
                  }}
                  numberOfMonths={1}
                  disabled={{ before: new Date() }}
                  className="rounded-md border shadow"
                />
              </div>
              
              <div className="flex items-center justify-between gap-2 border p-3 rounded-md">
                <div>
                  <div className="text-sm font-medium">Selected dates</div>
                  <div className="text-sm text-muted-foreground">{getDateRangeText()}</div>
                </div>
                {(checkIn || checkOut) && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                      setCheckIn(null);
                      setCheckOut(null);
                    }}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="guests" className="mt-3 p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border p-4 rounded-md">
                <div>
                  <h3 className="font-medium">Guests</h3>
                  <p className="text-sm text-muted-foreground">How many guests are coming?</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={decrementGuests}
                    disabled={guests <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-6 text-center">{guests}</span>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={incrementGuests}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex justify-between p-6 border-t">
          <Button 
            variant="outline" 
            onClick={resetSearch}
          >
            Clear all
          </Button>
          <Button 
            onClick={applySearch} 
            className="gap-2"
          >
            <Search className="h-4 w-4" />
            Search
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SearchModal;