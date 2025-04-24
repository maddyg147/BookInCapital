import { Property } from '@shared/schema';
import { Home, CheckCircle, Clock } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

interface PropertyDetailsProps {
  property: Property;
}

const PropertyDetails = ({ property }: PropertyDetailsProps) => {
  console.log("PropertyDetails - received property:", property);
  console.log("PropertyDetails - propertyType:", property?.propertyType);
  const { formatPrice } = useCurrency();
  
  return (
    <div className="flex-1">
      <div className="border-b border-gray-200 dark:border-gray-800 pb-3 pt-0 mt-3">
        <div className="flex justify-between items-center mb-0">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-0">
              Entire {property.propertyType ? property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1) : (property.bedrooms > 1 ? 'Villa' : 'Apartment')} hosted by Book In Capital
            </h3>
            <div className="flex space-x-6 text-gray-600 dark:text-gray-300 text-sm mt-0">
              <div>{property.maxGuests} guests</div>
              <div>{property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'}</div>
              <div>{property.bathrooms} {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}</div>
              {property.amenities && property.amenities.includes('Pool') && <div>Pool</div>}
            </div>
            

          </div>
          <div className="h-12 w-12 rounded-full flex items-center justify-center overflow-hidden">
            {property.showLogo ? (
              <img 
                src="/images/logo.png" 
                alt="Book In Capital Logo" 
                className="h-12 w-12 object-contain"
              />
            ) : (
              <div className="h-12 w-12 bg-gray-500 dark:bg-gray-700 rounded-full flex items-center justify-center text-white">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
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
              You'll have the {property.propertyType ? property.propertyType.toLowerCase() : (property.bedrooms > 1 ? 'villa' : 'apartment')} to yourself.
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
        <p className="text-gray-800 dark:text-white mb-4">
          {property.description}
        </p>
        <p className="text-gray-800 dark:text-white">
          Located in {property.location}, this property offers convenient access to local attractions.
        </p>
      </div>
      
      <div className="py-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">What this place offers</h3>
        <div className="grid grid-cols-2 gap-3">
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