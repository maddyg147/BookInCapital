import { useState } from 'react';
import { X, Home, Building2, Castle, Tent, Warehouse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';

interface FiltersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterState) => void;
}

export interface FilterState {
  priceRange: [number, number];
  propertyTypes: string[];
  amenities: string[];
  bedrooms: number | null;
  bathrooms: number | null;
  instantBook: boolean;
}

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Apartment', icon: Building2 },
  { id: 'house', label: 'House', icon: Home },
  { id: 'villa', label: 'Villa', icon: Castle },
  { id: 'cabin', label: 'Cabin', icon: Tent },
  { id: 'loft', label: 'Loft', icon: Warehouse },
];

const AMENITIES = [
  { id: 'wifi', label: 'Wifi' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'parking', label: 'Free parking' },
  { id: 'ac', label: 'Air conditioning' },
  { id: 'washer', label: 'Washer' },
  { id: 'dryer', label: 'Dryer' },
  { id: 'pool', label: 'Pool' },
  { id: 'gym', label: 'Gym' },
  { id: 'tv', label: 'TV' },
  { id: 'workspace', label: 'Dedicated workspace' },
];

const FiltersPanel = ({ isOpen, onClose, onApplyFilters }: FiltersPanelProps) => {
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [bedrooms, setBedrooms] = useState<number | null>(null);
  const [bathrooms, setBathrooms] = useState<number | null>(null);
  const [instantBook, setInstantBook] = useState(false);

  const togglePropertyType = (typeId: string) => {
    setSelectedPropertyTypes(prev =>
      prev.includes(typeId)
        ? prev.filter(t => t !== typeId)
        : [...prev, typeId]
    );
  };

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityId)
        ? prev.filter(a => a !== amenityId)
        : [...prev, amenityId]
    );
  };

  const handleClearAll = () => {
    setPriceRange([0, 1000]);
    setSelectedPropertyTypes([]);
    setSelectedAmenities([]);
    setBedrooms(null);
    setBathrooms(null);
    setInstantBook(false);
  };

  const handleApply = () => {
    onApplyFilters({
      priceRange,
      propertyTypes: selectedPropertyTypes,
      amenities: selectedAmenities,
      bedrooms,
      bathrooms,
      instantBook,
    });
    onClose();
  };

  const activeFiltersCount = 
    (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0) +
    selectedPropertyTypes.length +
    selectedAmenities.length +
    (bedrooms ? 1 : 0) +
    (bathrooms ? 1 : 0) +
    (instantBook ? 1 : 0);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold">Filters</SheetTitle>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-gray-500">
                Clear all
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="py-6 space-y-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Price range</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Nightly prices before fees and taxes
            </p>
            <Slider
              value={priceRange}
              onValueChange={(value) => setPriceRange(value as [number, number])}
              min={0}
              max={1000}
              step={10}
              className="mb-4"
            />
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 border rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Minimum</p>
                <p className="font-semibold">${priceRange[0]}</p>
              </div>
              <div className="text-gray-400">—</div>
              <div className="flex-1 border rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Maximum</p>
                <p className="font-semibold">${priceRange[1]}+</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Property type</h3>
            <div className="grid grid-cols-2 gap-3">
              {PROPERTY_TYPES.map((type) => {
                const isSelected = selectedPropertyTypes.includes(type.id);
                return (
                  <button
                    key={type.id}
                    onClick={() => togglePropertyType(type.id)}
                    className={`flex flex-col items-start p-4 border-2 rounded-xl transition-all ${
                      isSelected
                        ? 'border-gray-900 dark:border-white bg-gray-50 dark:bg-gray-800'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                    }`}
                    data-testid={`filter-property-${type.id}`}
                  >
                    <type.icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`} />
                    <span className={`text-sm font-medium ${isSelected ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                      {type.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Rooms and beds</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-3">Bedrooms</p>
                <div className="flex gap-2 flex-wrap">
                  {['Any', 1, 2, 3, 4, 5, '6+'].map((num) => (
                    <button
                      key={num}
                      onClick={() => setBedrooms(num === 'Any' ? null : (num === '6+' ? 6 : num as number))}
                      className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                        (num === 'Any' && bedrooms === null) || bedrooms === (num === '6+' ? 6 : num)
                          ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-gray-500'
                      }`}
                      data-testid={`filter-bedrooms-${num}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-3">Bathrooms</p>
                <div className="flex gap-2 flex-wrap">
                  {['Any', 1, 2, 3, 4, '5+'].map((num) => (
                    <button
                      key={num}
                      onClick={() => setBathrooms(num === 'Any' ? null : (num === '5+' ? 5 : num as number))}
                      className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                        (num === 'Any' && bathrooms === null) || bathrooms === (num === '5+' ? 5 : num)
                          ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-gray-500'
                      }`}
                      data-testid={`filter-bathrooms-${num}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Amenities</h3>
            <div className="grid grid-cols-2 gap-3">
              {AMENITIES.map((amenity) => (
                <div key={amenity.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={amenity.id}
                    checked={selectedAmenities.includes(amenity.id)}
                    onCheckedChange={() => toggleAmenity(amenity.id)}
                    data-testid={`filter-amenity-${amenity.id}`}
                  />
                  <Label htmlFor={amenity.id} className="text-sm cursor-pointer">
                    {amenity.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Booking options</h3>
            <div className="flex items-center justify-between p-4 border rounded-xl">
              <div>
                <p className="font-medium">Instant Book</p>
                <p className="text-sm text-gray-500">Listings you can book without waiting for Host approval</p>
              </div>
              <Checkbox
                checked={instantBook}
                onCheckedChange={(checked) => setInstantBook(checked as boolean)}
                data-testid="filter-instant-book"
              />
            </div>
          </div>
        </div>

        <SheetFooter className="border-t pt-4">
          <div className="flex w-full gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleApply} 
              className="flex-1 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 text-white"
              data-testid="btn-apply-filters"
            >
              Show results
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default FiltersPanel;
