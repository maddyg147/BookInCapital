import { useState, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Search, RotateCcw } from 'lucide-react';

// Fix for marker icons in Leaflet with React
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface LocationPickerProps {
  value?: {
    location?: string | null;
    latitude?: string | null;
    longitude?: string | null;
  };
  onChange: (data: {
    location: string;
    latitude: string;
    longitude: string;
  }) => void;
}

// Popular locations with coordinates for quick selection
const POPULAR_LOCATIONS = [
  { name: 'New York, NY, USA', coords: [40.7128, -74.0060] as [number, number] },
  { name: 'Los Angeles, CA, USA', coords: [34.0522, -118.2437] as [number, number] },
  { name: 'London, UK', coords: [51.5074, -0.1278] as [number, number] },
  { name: 'Paris, France', coords: [48.8566, 2.3522] as [number, number] },
  { name: 'Tokyo, Japan', coords: [35.6762, 139.6503] as [number, number] },
  { name: 'Sydney, Australia', coords: [-33.8688, 151.2093] as [number, number] },
  { name: 'Dubai, UAE', coords: [25.2048, 55.2708] as [number, number] },
  { name: 'Islamabad, Pakistan', coords: [33.6844, 73.0479] as [number, number] },
];

// Component for handling map clicks
function LocationMarker({ position, onLocationSelect }: { 
  position: [number, number] | null; 
  onLocationSelect: (latlng: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onLocationSelect([lat, lng]);
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={DefaultIcon} />
  );
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]);
  const [searchValue, setSearchValue] = useState('');

  // Initialize position from props
  useEffect(() => {
    if (value?.latitude && value?.longitude) {
      const lat = parseFloat(value.latitude);
      const lng = parseFloat(value.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        setPosition([lat, lng]);
        setMapCenter([lat, lng]);
      }
    }
  }, [value?.latitude, value?.longitude]);

  // Handle map click to select location
  const handleLocationSelect = useCallback(async (latlng: [number, number]) => {
    setPosition(latlng);
    setMapCenter(latlng);

    // Try to get location name using reverse geocoding
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng[0]}&lon=${latlng[1]}&zoom=10`
      );
      const data = await response.json();
      
      let locationName = '';
      if (data.display_name) {
        // Extract meaningful parts of the address
        const parts = data.display_name.split(',');
        if (parts.length >= 2) {
          locationName = `${parts[0].trim()}, ${parts[1].trim()}`;
        } else {
          locationName = parts[0].trim();
        }
      } else {
        locationName = `${latlng[0].toFixed(4)}, ${latlng[1].toFixed(4)}`;
      }

      onChange({
        location: locationName,
        latitude: latlng[0].toString(),
        longitude: latlng[1].toString(),
      });
    } catch (error) {
      console.warn('Failed to get location name:', error);
      // Fallback to coordinates
      onChange({
        location: `${latlng[0].toFixed(4)}, ${latlng[1].toFixed(4)}`,
        latitude: latlng[0].toString(),
        longitude: latlng[1].toString(),
      });
    }
  }, [onChange]);

  // Handle quick location selection
  const handleQuickLocation = (locationData: { name: string; coords: [number, number] }) => {
    setPosition(locationData.coords);
    setMapCenter(locationData.coords);
    onChange({
      location: locationData.name,
      latitude: locationData.coords[0].toString(),
      longitude: locationData.coords[1].toString(),
    });
  };

  // Handle search (basic geocoding)
  const handleSearch = async () => {
    if (!searchValue.trim()) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchValue)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        const coords: [number, number] = [parseFloat(result.lat), parseFloat(result.lon)];
        handleLocationSelect(coords);
      }
    } catch (error) {
      console.warn('Search failed:', error);
    }
  };

  // Reset location
  const handleReset = () => {
    setPosition(null);
    onChange({
      location: '',
      latitude: '',
      longitude: '',
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Select Property Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="location-search">Search for a location</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="location-search"
                placeholder="Enter city, address, or landmark..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch} size="sm">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-end">
            <Button onClick={handleReset} variant="outline" size="sm">
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
          </div>
        </div>

        {/* Quick locations */}
        <div>
          <Label>Popular locations</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
            {POPULAR_LOCATIONS.map((loc) => (
              <Button
                key={loc.name}
                variant="outline"
                size="sm"
                onClick={() => handleQuickLocation(loc)}
                className="text-xs justify-start"
              >
                {loc.name.split(',')[0]}
              </Button>
            ))}
          </div>
        </div>

        {/* Map */}
        <div>
          <Label>Click on the map to select location</Label>
          <div className="h-[400px] w-full mt-2 rounded-lg overflow-hidden border">
            <MapContainer
              center={mapCenter}
              zoom={10}
              style={{ height: '100%', width: '100%' }}
              attributionControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <LocationMarker position={position} onLocationSelect={handleLocationSelect} />
            </MapContainer>
          </div>
        </div>

        {/* Current selection */}
        {position && (
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-800 dark:text-green-400">
              <MapPin className="h-4 w-4" />
              <div>
                <p className="font-semibold">Selected Location</p>
                <p className="text-sm">{value?.location || 'Unknown location'}</p>
                <p className="text-xs opacity-75">
                  Coordinates: {position[0].toFixed(6)}, {position[1].toFixed(6)}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}