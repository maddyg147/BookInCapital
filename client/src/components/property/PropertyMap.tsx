import { useState } from 'react';
import { Property } from '@shared/schema';
import { MapPin } from 'lucide-react';

interface PropertyMapProps {
  property: Property;
}

const PropertyMap = ({ property }: PropertyMapProps) => {
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  
  // Get a static map image for the location
  const getStaticMapUrl = () => {
    // If property has latitude and longitude, use them
    if (property.latitude && property.longitude) {
      return `https://maps.googleapis.com/maps/api/staticmap?center=${property.latitude},${property.longitude}&zoom=14&size=800x400&maptype=roadmap&markers=color:red%7C${property.latitude},${property.longitude}`;
    }
    
    // Otherwise, use the location name to get a map
    const encodedLocation = encodeURIComponent(property.location);
    return `https://maps.googleapis.com/maps/api/staticmap?center=${encodedLocation}&zoom=14&size=800x400&maptype=roadmap&markers=color:red%7C${encodedLocation}`;
  };
  
  // Get an image of the area from Unsplash based on the location
  const getLocationImage = () => {
    const locationName = property.location.split(',')[0].trim();
    return `https://source.unsplash.com/800x400/?${encodeURIComponent(locationName + ' city')}`;
  };
  
  const staticMapUrl = getStaticMapUrl();
  const locationImageUrl = getLocationImage();
  
  return (
    <div className="mt-8 border-t border-gray-200 dark:border-gray-800 pt-8">
      <h2 className="text-2xl font-semibold mb-4">
        <div className="flex items-center">
          <MapPin className="h-5 w-5 text-primary mr-2" />
          <span>Where you'll be</span>
        </div>
      </h2>
      
      <p className="mb-4 text-gray-700 dark:text-gray-300">{property.location}</p>
      
      <div className="w-full h-[400px] rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
        {/* Show a location image from Unsplash */}
        <img 
          src={locationImageUrl}
          alt={`${property.location}`}
          className={`w-full h-full object-cover transition-opacity duration-300 ${isMapLoaded ? 'opacity-0 absolute' : 'opacity-100'}`}
          onLoad={() => setIsMapLoaded(true)}
        />
        
        {/* Add map overlay with semi-transparent overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-black/30 absolute inset-0 z-10 flex items-center justify-center">
            <div className="text-white text-center px-6 py-4 rounded-lg bg-black/70 z-20">
              <MapPin className="h-8 w-8 mx-auto mb-2" />
              <p className="text-lg font-semibold mb-1">{property.location}</p>
              <p className="text-sm">Exact location provided after booking</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Exact location provided after booking
        </p>
        
        <button 
          className="text-sm font-medium text-primary hover:underline flex items-center"
        >
          <MapPin className="h-4 w-4 mr-1" />
          <span>Show on larger map</span>
        </button>
      </div>
    </div>
  );
};

export default PropertyMap;