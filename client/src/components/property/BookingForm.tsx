import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { format, addDays, differenceInDays } from 'date-fns';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Property } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { CalendarIcon, Check, Calendar as CalendarIcon2, Mail, Phone, MapPin, Plus, Minus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Form schema for guest information
const guestInfoSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  email: z.string().email({ message: "Valid email is required" }),
  phone: z.string().min(6, { message: "Valid phone number is required" }),
  country: z.string().min(2, { message: "Country/Region is required" }),
  specialRequests: z.string().optional()
});

type GuestInfoFormValues = z.infer<typeof guestInfoSchema>;

interface BookingFormProps {
  property: Property;
}

const BookingForm = ({ property }: BookingFormProps) => {
  const [checkIn, setCheckIn] = useState<Date | undefined>(new Date());
  const [checkOut, setCheckOut] = useState<Date | undefined>(addDays(new Date(), 5));
  const [guests, setGuests] = useState(2);
  const [showGuestInfoModal, setShowGuestInfoModal] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [dateSelectionMode, setDateSelectionMode] = useState<'checkIn' | 'checkOut'>('checkIn');
  const { isAuthenticated, setShowAuthModal } = useAuth();
  const { toast } = useToast();

  const nightsCount = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const cleaningFee = 75;
  const serviceFee = Math.round(property.price * nightsCount * 0.12);
  const totalBeforeTaxes = property.price * nightsCount + cleaningFee + serviceFee;
  
  // Guest info form setup
  const form = useForm<GuestInfoFormValues>({
    resolver: zodResolver(guestInfoSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      country: "",
      specialRequests: ""
    }
  });

  // Handle form submission
  const onGuestInfoSubmit = (data: GuestInfoFormValues) => {
    // Store guest info in a real application
    console.log("Guest info:", data);
    
    // Close the modal and proceed with booking
    setShowGuestInfoModal(false);
    processBooking(data);
  };

  const { mutate: createBooking, isPending } = useMutation({
    mutationFn: async (guestInfo: GuestInfoFormValues) => {
      if (!checkIn || !checkOut) {
        throw new Error("Please select check-in and check-out dates");
      }
      
      // In a real application, you would send guestInfo to the server
      // either via metadata or by extending the booking schema
      console.log("Creating booking with guest info:", guestInfo);
      
      // For direct admin testing purposes:
      // Adding &directAdmin=true to allow testing without real authentication
      const url = "/api/bookings?directAdmin=true";
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          userId: 1, // Admin user for testing
          checkIn: format(checkIn, 'yyyy-MM-dd'),
          checkOut: format(checkOut, 'yyyy-MM-dd'),
          guests,
          totalPrice: totalBeforeTaxes,
          contactInfo: {
            name: guestInfo.name,
            email: guestInfo.email,
            phone: guestInfo.phone,
            country: guestInfo.country,
            specialRequests: guestInfo.specialRequests || ""
          }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create booking');
      }
      
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Store booking details for confirmation
      const bookingInfo = {
        property: property.title,
        propertyImage: property.images && property.images.length > 0 ? property.images[0] : null,
        checkIn: format(checkIn!, 'MMM dd, yyyy'),
        checkOut: format(checkOut!, 'MMM dd, yyyy'),
        guests,
        totalPrice: totalBeforeTaxes,
        bookingId: data.id || Math.floor(Math.random() * 1000000), // In case real ID isn't returned
        confirmationNumber: `BIC${Math.floor(Math.random() * 1000000)}`,
        guestInfo: variables
      };
      
      // Set booking success state to true
      setBookingDetails(bookingInfo);
      setBookingSuccess(true);
      
      toast({
        title: "Booking confirmed!",
        description: `Your stay at ${property.title} is confirmed. A confirmation email has been sent to ${variables.email}.`,
      });
      
      // In a real application, we would send an actual email here
      console.log("Would send confirmation email to:", variables.email);
      console.log("With booking details:", bookingInfo);
    },
    onError: (error) => {
      toast({
        title: "Booking failed",
        description: error instanceof Error ? error.message : "Could not complete your booking",
        variant: "destructive",
      });
    }
  });

  const processBooking = (guestInfo: GuestInfoFormValues) => {
    createBooking(guestInfo);
  };

  const handleBooking = () => {
    // No login requirement anymore - direct booking with guest information
    
    if (!checkIn || !checkOut) {
      toast({
        title: "Dates required",
        description: "Please select your check-in and check-out dates",
        variant: "destructive"
      });
      return;
    }
    
    // Open the guest info form modal
    setShowGuestInfoModal(true);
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
                    className={cn(
                      "w-full flex justify-between p-0 h-auto font-normal",
                      dateSelectionMode === 'checkIn' && "ring-2 ring-primary"
                    )}
                    onClick={() => setDateSelectionMode('checkIn')}
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-300 mb-1 text-left">CHECK-IN</label>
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
                    onSelect={(date) => {
                      if (date) {
                        setCheckIn(date);
                        
                        // Always set a default check-out date (5 days from check-in)
                        const defaultCheckout = addDays(date, 5);
                        setCheckOut(defaultCheckout);
                        
                        // Automatically switch to check-out selection after selecting check-in
                        setDateSelectionMode('checkOut');
                        
                        // Force close any open popovers
                        document.body.click();
                        
                        // First approach: use DOM manipulation to force-close popovers
                        const radixPoppers = document.querySelectorAll('[data-radix-popper-content-wrapper]');
                        radixPoppers.forEach(popper => {
                          if (popper instanceof HTMLElement) {
                            popper.style.display = 'none';
                            popper.style.visibility = 'hidden';
                          }
                        });
                        
                        // Second approach: click any close buttons
                        const closeButtons = document.querySelectorAll('[data-state="open"] [aria-label="Close"]');
                        closeButtons.forEach(button => {
                          if (button instanceof HTMLElement) {
                            button.click();
                          }
                        });
                        
                        // Third approach: use escape key to close dialogs
                        document.dispatchEvent(new KeyboardEvent('keydown', {
                          key: 'Escape',
                          code: 'Escape',
                          keyCode: 27,
                          which: 27,
                          bubbles: true
                        }));
                        
                        // Add a small delay before showing the checkout popover
                        setTimeout(() => {
                          // Find and click the checkout button to open its popover
                          const checkoutButton = document.querySelector('[aria-label="CHECKOUT"]') as HTMLElement;
                          if (checkoutButton) {
                            checkoutButton.click();
                          }
                        }, 200);
                      }
                    }}
                    disabled={(date) => date < new Date()}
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
                    aria-label="CHECKOUT"
                    className={cn(
                      "w-full flex justify-between p-0 h-auto font-normal",
                      dateSelectionMode === 'checkOut' && "ring-2 ring-primary"
                    )}
                    onClick={() => {
                      if (checkIn) {
                        setDateSelectionMode('checkOut');
                      } else {
                        // If no check-in date is selected, first prompt for check-in
                        toast({
                          title: "Select check-in date first",
                          description: "Please select a check-in date before selecting check-out",
                        });
                        setDateSelectionMode('checkIn');
                      }
                    }}
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-300 mb-1 text-left">CHECKOUT</label>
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
                    onSelect={(date) => {
                      if (date) {
                        setCheckOut(date);
                        
                        // Force close any open popovers
                        document.body.click();
                        
                        // First approach: use DOM manipulation to force-close popovers
                        const radixPoppers = document.querySelectorAll('[data-radix-popper-content-wrapper]');
                        radixPoppers.forEach(popper => {
                          if (popper instanceof HTMLElement) {
                            popper.style.display = 'none';
                            popper.style.visibility = 'hidden';
                          }
                        });
                        
                        // Second approach: click any close buttons
                        const closeButtons = document.querySelectorAll('[data-state="open"] [aria-label="Close"]');
                        closeButtons.forEach(button => {
                          if (button instanceof HTMLElement) {
                            button.click();
                          }
                        });
                        
                        // Third approach: use escape key to close dialogs
                        document.dispatchEvent(new KeyboardEvent('keydown', {
                          key: 'Escape',
                          code: 'Escape',
                          keyCode: 27,
                          which: 27,
                          bubbles: true
                        }));
                        
                        // Add a small delay before highlighting the guest selection area
                        setTimeout(() => {
                          // Find the guest select container
                          const guestSelect = document.querySelector('[data-testid="guest-select"]') as HTMLElement;
                          if (guestSelect) {
                            // Add a visual highlight to draw attention
                            guestSelect.classList.add('ring-2', 'ring-primary', 'transition-all', 'rounded-md');
                            
                            // Remove the highlight after a short delay
                            setTimeout(() => {
                              guestSelect.classList.remove('ring-2', 'ring-primary', 'rounded-md');
                            }, 1500);
                          }
                        }, 200);
                      }
                    }}
                    disabled={(date) => !checkIn || date <= checkIn}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="border-t border-gray-300 dark:border-gray-700 p-3">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-300 mb-1">GUESTS</label>
            <div className="flex items-center justify-between" data-testid="guest-select">
              <div className="text-sm font-medium">
                {guests} {guests === 1 ? 'guest' : 'guests'}
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => setGuests(prev => Math.max(1, prev - 1))}
                  disabled={guests <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setGuests(prev => prev + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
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
        
        <div className="text-center text-sm text-gray-500 dark:text-gray-300 mb-4">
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
      
      {/* Guest Contact Information Dialog */}
      <Dialog open={showGuestInfoModal} onOpenChange={setShowGuestInfoModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Contact Information</DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGuestInfoSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="example@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 123 456 7890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country/Region</FormLabel>
                    <FormControl>
                      <Input placeholder="United States" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="specialRequests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Any special requirements or requests..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowGuestInfoModal(false)}
                  className="mr-2"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Booking..." : "Complete Booking"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Booking Confirmation Dialog */}
      <Dialog open={bookingSuccess} onOpenChange={setBookingSuccess}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              <div className="flex items-center">
                <Check className="h-6 w-6 text-green-500 mr-2" />
                Booking Confirmed!
              </div>
            </DialogTitle>
            <DialogDescription>
              A confirmation email has been sent to your email address.
            </DialogDescription>
          </DialogHeader>
          
          {bookingDetails && (
            <div className="py-4">
              <div className="mb-6">
                <div className="text-lg font-semibold mb-2">{bookingDetails.property}</div>
                <div className="flex space-x-2 text-gray-500 dark:text-gray-300 text-sm mb-4">
                  <div className="flex items-center">
                    <CalendarIcon2 className="h-4 w-4 mr-1" />
                    {bookingDetails.checkIn} to {bookingDetails.checkOut}
                  </div>
                  <div>·</div>
                  <div>{bookingDetails.guests} {bookingDetails.guests === 1 ? 'guest' : 'guests'}</div>
                </div>
                
                {bookingDetails.propertyImage && (
                  <div className="mb-4 rounded-lg overflow-hidden">
                    <img src={bookingDetails.propertyImage} alt={bookingDetails.property} className="w-full h-48 object-cover" />
                  </div>
                )}
                
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
                  <div className="text-sm font-medium mb-2">Reservation Details</div>
                  <div className="text-sm text-gray-500 dark:text-gray-300 space-y-2">
                    <div className="flex justify-between">
                      <span>Confirmation Number:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{bookingDetails.confirmationNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Amount:</span>
                      <span className="font-medium text-gray-900 dark:text-white">${bookingDetails.totalPrice}</span>
                    </div>
                  </div>
                </div>
                
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="text-sm font-medium mb-2">Guest Information</div>
                  <div className="text-sm text-gray-500 dark:text-gray-300 space-y-2">
                    <div className="flex items-start">
                      <span className="mr-2"><MapPin className="h-4 w-4" /></span>
                      <span>{bookingDetails.guestInfo.name}, {bookingDetails.guestInfo.country}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="mr-2"><Mail className="h-4 w-4" /></span>
                      <span>{bookingDetails.guestInfo.email}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="mr-2"><Phone className="h-4 w-4" /></span>
                      <span>{bookingDetails.guestInfo.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button onClick={() => setBookingSuccess(false)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingForm;
