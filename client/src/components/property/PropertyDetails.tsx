import { Property } from '@shared/schema';
import { Home, CheckCircle, Clock } from 'lucide-react';

interface PropertyDetailsProps {
  property: Property;
}

const PropertyDetails = ({ property }: PropertyDetailsProps) => {
  // Debug log to check if guestFavorite property exists and its value
  console.log("PropertyDetails component - property data:", property);
  console.log("PropertyDetails component - guestFavorite value:", property.guestFavorite);
  return (
    <div className="flex-1">
      <div className="border-b border-gray-200 dark:border-gray-800 pb-3 pt-0 mt-3">
        <div className="flex justify-between items-center mb-0">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-0">
              Entire {property.bedrooms > 1 ? 'villa' : 'apartment'} hosted by Book In Capital
            </h3>
            <div className="flex space-x-6 text-gray-600 dark:text-gray-300 text-sm mt-0">
              <div>{property.maxGuests} guests</div>
              <div>{property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'}</div>
              <div>{property.bathrooms} {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}</div>
              {property.amenities && property.amenities.includes('Pool') && <div>Pool</div>}
            </div>
            
            {property.guestFavorite && (
              <div className="mt-3 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-between p-3">
                <div className="flex items-center space-x-1">
                  <svg className="h-5 w-5 text-gray-600 dark:text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zM12 5v3M12 16v3M5 12h3M16 12h3" />
                  </svg>
                  <span className="font-medium">Guest favorite</span>
                  <svg className="h-5 w-5 text-gray-600 dark:text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zM12 5v3M12 16v3M5 12h3M16 12h3" />
                  </svg>
                </div>
                
                <div className="w-px h-10 bg-gray-300 dark:bg-gray-600"></div>
                
                <div className="flex flex-col items-center">
                  <div className="text-xl font-semibold">4.83</div>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="h-4 w-4 text-black dark:text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                    ))}
                  </div>
                </div>
                
                <div className="w-px h-10 bg-gray-300 dark:bg-gray-600"></div>
                
                <div className="text-center">
                  <span className="text-xl font-semibold">47</span>
                  <div className="underline">Reviews</div>
                </div>
              </div>
            )}
          </div>
          <div className="h-12 w-12 bg-gray-500 dark:bg-gray-700 rounded-full flex items-center justify-center text-white">
            {property.showLogo ? (
              <span className="text-xs font-bold">BIC</span>
            ) : (
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            )}
          </div>
        </div>
      </div>
      
      <div className="py-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-start space-x-4 mb-3">
          <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
            <Home className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800 dark:text-white">Entire home</h4>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              You'll have the {property.bedrooms > 1 ? 'villa' : 'apartment'} to yourself.
            </p>
          </div>
        </div>
        
        <div className="flex items-start space-x-4 mb-4">
          <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
            <CheckCircle className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800 dark:text-white">Enhanced Clean</h4>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              This host has committed to our cleaning process.
            </p>
          </div>
        </div>
        
        <div className="flex items-start space-x-4">
          <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
            <Clock className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800 dark:text-white">Great check-in experience</h4>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              100% of recent guests gave the check-in process a 5-star rating.
            </p>
          </div>
        </div>
      </div>
      
      <div className="py-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">About this space</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          {property.description}
        </p>
        <p className="text-gray-600 dark:text-gray-300">
          Located in {property.location}, this property offers convenient access to local attractions.
        </p>
      </div>
      
      <div className="py-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">What this place offers</h3>
        <div className="grid grid-cols-2 gap-4">
          {property.amenities && property.amenities.map((amenity, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="p-1">
                <svg className="h-6 w-6 text-gray-600 dark:text-gray-300" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <span className="text-gray-600 dark:text-gray-300">{amenity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;