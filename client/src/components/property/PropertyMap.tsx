import { useState, useEffect } from 'react';
import { Property } from '@shared/schema';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface PropertyMapProps {
  property: Property;
}

const PropertyMap = ({ property }: PropertyMapProps) => {
  const [mapCenter, setMapCenter] = useState<[number, number]>([0, 0]);
  const [map, setMap] = useState<any>(null);
  
  useEffect(() => {
    // This is needed to ensure we only import Leaflet on the client side
    // because Leaflet accesses window/document which don't exist during SSR
    import('leaflet').then(L => {
      // Fix Leaflet default marker icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      });

      // Custom pin icon
      const customIcon = new L.Icon({
        iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      // Check if the property has valid coordinates
      let center: [number, number];
      if (property.latitude && property.longitude) {
        center = [parseFloat(property.latitude), parseFloat(property.longitude)];
      } else {
        // Default coordinates if not available - use a placeholder location
        const defaultCoordinates: Record<string, [number, number]> = {
          "Los Angeles": [34.0522, -118.2437],
          "Aspen": [39.1911, -106.8175],
          "Malibu": [34.0259, -118.7798],
          "Big Bear": [34.2439, -116.9114],
          "Tuscany": [43.7711, 11.2486],
          "Portland": [45.5152, -122.6784],
          "Edinburgh": [55.9533, -3.1883],
          "Miami": [25.7617, -80.1918],
          "Rovaniemi": [66.5039, 25.7294],
          "Sedona": [34.8697, -111.7610]
        };
        
        // Try to find a match for the location in our default coordinates
        const locationKey = Object.keys(defaultCoordinates).find(
          key => property.location.includes(key)
        );
        
        if (locationKey) {
          center = defaultCoordinates[locationKey];
        } else {
          // If no match, use a global default (New York City)
          center = [40.7128, -74.0060];
        }
      }
      
      setMapCenter(center);

      // Create map
      if (!map) {
        // Initialize map if it doesn't already exist
        const mapContainerId = `mapContainer-${property.id}`;
        const mapContainer = document.getElementById(mapContainerId);
        if (mapContainer) {
          // Clear previous map if it exists
          mapContainer.innerHTML = '';
          const newMap = L.map(mapContainerId).setView(center, 13);
          
          // Add tile layer
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }).addTo(newMap);
          
          // Add marker
          const marker = L.marker(center, { icon: customIcon }).addTo(newMap);
          marker.bindPopup(`
            <b>${property.location}</b><br>
            <span style="font-size: 12px;">Exact location provided after booking</span>
          `);
          
          setMap(newMap);
        }
      } else {
        // Update existing map
        map.setView(center, 13);
      }
    });

    // Cleanup map on unmount
    return () => {
      if (map) {
        map.remove();
        setMap(null);
      }
    };
  }, [property.id, property.location, property.latitude, property.longitude, map]);
  
  // Get an image of the area from Unsplash based on the location
  const getLocationImage = () => {
    const locationName = property.location.split(',')[0].trim();
    return `https://source.unsplash.com/800x400/?${encodeURIComponent(locationName + ' city')}`;
  };
  
  const locationImageUrl = getLocationImage();
  
  return (
    <div className="mt-8 border-t border-gray-200 dark:border-gray-800 pt-8">
      <h2 className="text-2xl font-semibold mb-4">
        <div className="flex items-center">
          <MapPin className="h-5 w-5 text-primary dark:text-white mr-2" />
          <span>Where you'll be</span>
        </div>
      </h2>
      
      <p className="mb-4 text-gray-700 dark:text-gray-300">{property.location}</p>
      
      <div className="w-full h-[400px] rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
        {/* Map container for Leaflet */}
        <div id={`mapContainer-${property.id}`} className="w-full h-full z-10"></div>
        
        {/* Semi-transparent overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="bg-black/10 absolute inset-0 z-20"></div>
        </div>
        
        {/* Centered info box */}
        <div className="absolute bottom-4 left-4 z-30 pointer-events-none">
          <div className="text-white px-4 py-3 rounded-lg bg-black/70">
            <p className="text-base font-semibold">{property.location}</p>
            <p className="text-xs mt-1">Exact location provided after booking</p>
          </div>
        </div>
      </div>
      
      <div className="mt-2 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          The area of this property is near {property.location.split(',')[0]}
        </p>
        
        <a 
          href={
            property.latitude && property.longitude 
              ? `https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.location)}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary dark:text-blue-400 hover:underline flex items-center"
        >
          <MapPin className="h-4 w-4 mr-1 text-primary dark:text-blue-400" />
          <span>Show on Google Maps</span>
        </a>
      </div>
    </div>
  );
};

export default PropertyMap;