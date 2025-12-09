import { useState } from 'react';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { useSearch } from '@/context/SearchContext';
import { format } from 'date-fns';

const HeroSection = () => {
  const { 
    location, 
    checkIn, 
    checkOut, 
    guests, 
    openSearchModal,
    setLocation,
    applySearch
  } = useSearch();

  const [activeTab, setActiveTab] = useState<'location' | 'dates' | 'guests' | null>(null);

  const formatDateRange = () => {
    if (!checkIn && !checkOut) return 'Add dates';
    if (checkIn && !checkOut) return format(checkIn, 'MMM d');
    if (checkIn && checkOut) return `${format(checkIn, 'MMM d')} - ${format(checkOut, 'MMM d')}`;
    return 'Add dates';
  };

  const getGuestsText = () => {
    if (guests === 1) return 'Add guests';
    return `${guests} guests`;
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
      
      <div className="absolute inset-0 opacity-30 dark:opacity-20">
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-rose-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative max-w-[1440px] mx-auto px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-10 md:mb-14">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            Find your perfect
            <span className="block bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
              getaway in Pakistan
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover handpicked luxury apartments and villas in Islamabad's most prestigious locations
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-full shadow-xl shadow-gray-200/50 dark:shadow-gray-900/50 p-2 flex flex-col md:flex-row items-stretch md:items-center">
            <button
              onClick={() => openSearchModal('location')}
              className={`flex-1 flex items-center gap-3 px-6 py-4 rounded-full transition-all hover:bg-gray-50 dark:hover:bg-gray-700 ${
                activeTab === 'location' ? 'bg-gray-50 dark:bg-gray-700' : ''
              }`}
              onMouseEnter={() => setActiveTab('location')}
              onMouseLeave={() => setActiveTab(null)}
              data-testid="hero-search-location"
            >
              <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-left">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Where</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                  {location === 'Anywhere' ? 'Search destinations' : location}
                </p>
              </div>
            </button>

            <div className="hidden md:block w-px h-10 bg-gray-200 dark:bg-gray-700" />

            <button
              onClick={() => openSearchModal('dates')}
              className={`flex-1 flex items-center gap-3 px-6 py-4 rounded-full transition-all hover:bg-gray-50 dark:hover:bg-gray-700 ${
                activeTab === 'dates' ? 'bg-gray-50 dark:bg-gray-700' : ''
              }`}
              onMouseEnter={() => setActiveTab('dates')}
              onMouseLeave={() => setActiveTab(null)}
              data-testid="hero-search-dates"
            >
              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-left">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Check in - Check out</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {formatDateRange()}
                </p>
              </div>
            </button>

            <div className="hidden md:block w-px h-10 bg-gray-200 dark:bg-gray-700" />

            <button
              onClick={() => openSearchModal('guests')}
              className={`flex-1 flex items-center gap-3 px-6 py-4 rounded-full transition-all hover:bg-gray-50 dark:hover:bg-gray-700 ${
                activeTab === 'guests' ? 'bg-gray-50 dark:bg-gray-700' : ''
              }`}
              onMouseEnter={() => setActiveTab('guests')}
              onMouseLeave={() => setActiveTab(null)}
              data-testid="hero-search-guests"
            >
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="text-left">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Who</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {getGuestsText()}
                </p>
              </div>
            </button>

            <button
              onClick={() => applySearch()}
              className="m-2 px-8 py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 text-white font-semibold rounded-full transition-all shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 flex items-center gap-2"
              data-testid="hero-search-button"
            >
              <Search className="w-5 h-5" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-4 md:gap-8">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-sm font-medium">Verified Properties</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-sm font-medium">Secure Booking</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </div>
            <span className="text-sm font-medium">24/7 Support</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
