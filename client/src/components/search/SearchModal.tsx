import { useEffect, useState } from 'react';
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
import { 
  Minus, 
  Plus, 
  Search, 
  MapPin, 
  Calendar as CalendarIcon, 
  Users,
  X
} from 'lucide-react';

const POPULAR_LOCATIONS = [
  'New York, NY',
  'Los Angeles, CA',
  'San Francisco, CA',
  'Miami, FL',
  'Chicago, IL',
  'Austin, TX'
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

  // Update the currentTab when activeTab changes
  useEffect(() => {
    if (isSearchModalOpen) {
      setCurrentTab(activeTab);
    }
  }, [activeTab, isSearchModalOpen]);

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

  return (
    <Dialog open={isSearchModalOpen} onOpenChange={closeSearchModal}>
      <DialogContent className="sm:max-w-[550px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-xl font-bold">Search</DialogTitle>
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute right-4 top-4 rounded-full" 
            onClick={closeSearchModal}
          >
            <X className="h-4 w-4" />
          </Button>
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
                  value={location === 'Anywhere' ? '' : location}
                  onChange={(e) => setLocation(e.target.value || 'Anywhere')}
                  className="pl-10"
                />
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Popular destinations</h3>
                <div className="grid grid-cols-2 gap-2">
                  {POPULAR_LOCATIONS.map((loc) => (
                    <Button
                      key={loc}
                      variant="outline"
                      className="justify-start"
                      onClick={() => setLocation(loc)}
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