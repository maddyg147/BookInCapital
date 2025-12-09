import { useState } from 'react';
import { Property } from '@shared/schema';
import { useCurrency } from '@/context/CurrencyContext';
import { Button } from '@/components/ui/button';
import { Star, Calendar } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import BookingForm from './BookingForm';

interface MobileBookingBarProps {
  property: Property;
}

const MobileBookingBar = ({ property }: MobileBookingBarProps) => {
  const { formatPrice } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);

  const rating = property.rating || 4.9;
  const reviewCount = property.reviewCount || 0;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 md:hidden z-50 shadow-lg">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {formatPrice(property.price)}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">/ night</span>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-3.5 h-3.5 fill-current text-gray-900 dark:text-white" />
              <span className="font-medium">{rating.toFixed(1)}</span>
              {reviewCount > 0 && (
                <span className="text-gray-500 dark:text-gray-400">({reviewCount} reviews)</span>
              )}
            </div>
          </div>
          
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button 
                className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 text-white font-semibold px-6 py-3 rounded-lg shadow-md"
                data-testid="btn-mobile-reserve"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Check availability
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[85vh] overflow-y-auto rounded-t-2xl">
              <SheetHeader className="mb-4">
                <SheetTitle className="text-left">Book your stay</SheetTitle>
              </SheetHeader>
              <BookingForm property={property} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      <div className="h-24 md:hidden" aria-hidden="true" />
    </>
  );
};

export default MobileBookingBar;
