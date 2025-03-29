import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { format, addDays, differenceInDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Property } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BookingFormProps {
  property: Property;
}

const BookingForm = ({ property }: BookingFormProps) => {
  const [checkIn, setCheckIn] = useState<Date | undefined>(new Date());
  const [checkOut, setCheckOut] = useState<Date | undefined>(addDays(new Date(), 5));
  const [guests, setGuests] = useState(2);
  const { isAuthenticated, setShowAuthModal } = useAuth();
  const { toast } = useToast();

  const nightsCount = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const cleaningFee = 75;
  const serviceFee = Math.round(property.price * nightsCount * 0.12);
  const totalBeforeTaxes = property.price * nightsCount + cleaningFee + serviceFee;

  const { mutate: createBooking, isPending } = useMutation({
    mutationFn: async () => {
      if (!checkIn || !checkOut) {
        throw new Error("Please select check-in and check-out dates");
      }
      
      return apiRequest("POST", "/api/bookings", {
        propertyId: property.id,
        checkIn: format(checkIn, 'yyyy-MM-dd'),
        checkOut: format(checkOut, 'yyyy-MM-dd'),
        guests,
        totalPrice: totalBeforeTaxes
      });
    },
    onSuccess: () => {
      toast({
        title: "Booking confirmed!",
        description: `Your stay at ${property.title} is confirmed. Check your bookings for details.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Booking failed",
        description: error instanceof Error ? error.message : "Could not complete your booking",
        variant: "destructive",
      });
    }
  });

  const handleBooking = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please login or sign up to complete your booking",
      });
      setShowAuthModal(true);
      return;
    }
    
    if (!checkIn || !checkOut) {
      toast({
        title: "Dates required",
        description: "Please select your check-in and check-out dates",
        variant: "destructive"
      });
      return;
    }
    
    createBooking();
  };

  return (
    <div className="md:w-80 flex-shrink-0">
      <div className="sticky top-24 border border-gray-200 dark:border-gray-800 rounded-xl p-6 bg-white dark:bg-gray-800 shadow-lg">
        <div className="mb-4">
          <span className="text-xl font-semibold text-gray-800 dark:text-white">${property.price}</span>
          <span className="text-gray-600 dark:text-gray-300"> night</span>
        </div>
        
        {/* Date Picker */}
        <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden mb-4">
          <div className="flex">
            <div className="w-1/2 p-3 border-r border-gray-300 dark:border-gray-700">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full flex justify-between p-0 h-auto font-normal"
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 text-left">CHECK-IN</label>
                      <div className="text-sm font-medium text-left">
                        {checkIn ? format(checkIn, 'MM/dd/yyyy') : "Select date"}
                      </div>
                    </div>
                    <CalendarIcon className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={setCheckIn}
                    disabled={(date) => date < new Date() || (checkOut ? date >= checkOut : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="w-1/2 p-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full flex justify-between p-0 h-auto font-normal"
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 text-left">CHECKOUT</label>
                      <div className="text-sm font-medium text-left">
                        {checkOut ? format(checkOut, 'MM/dd/yyyy') : "Select date"}
                      </div>
                    </div>
                    <CalendarIcon className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={setCheckOut}
                    disabled={(date) => !checkIn || date <= checkIn}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="border-t border-gray-300 dark:border-gray-700 p-3">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">GUESTS</label>
            <Select value={guests.toString()} onValueChange={(value) => setGuests(parseInt(value))}>
              <SelectTrigger className="bg-transparent">
                <SelectValue placeholder="Select number of guests" />
              </SelectTrigger>
              <SelectContent>
                {[...Array(property.maxGuests)].map((_, index) => (
                  <SelectItem key={index + 1} value={(index + 1).toString()}>
                    {index + 1} {index === 0 ? 'guest' : 'guests'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Book Button */}
        <Button 
          className="w-full bg-primary hover:bg-primary/90 text-white py-3 px-4 rounded-lg transition mb-4"
          onClick={handleBooking}
          disabled={isPending}
        >
          {isPending ? "Processing..." : "Reserve"}
        </Button>
        
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 mb-4">
          You won't be charged yet
        </div>
        
        {/* Price Breakdown */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-300 underline">
              ${property.price} x {nightsCount} nights
            </span>
            <span className="text-gray-600 dark:text-gray-300">${property.price * nightsCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-300 underline">Cleaning fee</span>
            <span className="text-gray-600 dark:text-gray-300">${cleaningFee}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-300 underline">Service fee</span>
            <span className="text-gray-600 dark:text-gray-300">${serviceFee}</span>
          </div>
          <div className="flex justify-between pt-4 border-t border-gray-200 dark:border-gray-700 font-semibold">
            <span className="text-gray-800 dark:text-white">Total before taxes</span>
            <span className="text-gray-800 dark:text-white">${totalBeforeTaxes}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
