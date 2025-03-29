import { useSearch } from '@/context/SearchContext';
import { format } from 'date-fns';
import { Search } from 'lucide-react';

interface SearchBarProps {
  mobile?: boolean;
}

const SearchBar = ({ mobile = false }: SearchBarProps) => {
  const { 
    location, 
    checkIn, 
    checkOut, 
    guests, 
    openSearchModal
  } = useSearch();
  
  const formatDateShort = (date: Date | null) => {
    if (!date) return '';
    return format(date, 'MMM d');
  };
  
  const getDateRangeText = () => {
    if (!checkIn && !checkOut) return 'Any week';
    if (checkIn && !checkOut) return formatDateShort(checkIn);
    return `${formatDateShort(checkIn)} - ${formatDateShort(checkOut)}`;
  };
  
  const getGuestsText = () => {
    if (guests === 1) return '1 guest';
    return `${guests} guests`;
  };

  if (mobile) {
    return (
      <button 
        className="w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition"
        onClick={() => openSearchModal('location')}
      >
        <Search className="h-4 w-4 text-gray-800 dark:text-gray-200 mr-3" />
        <div className="flex flex-col items-start">
          <span className="text-sm font-medium">Where to?</span>
          <div className="flex text-xs text-gray-500 dark:text-gray-400">
            <span>{location === 'Anywhere' ? 'Anywhere' : location}</span>
            <span className="mx-1">·</span>
            <span>{getDateRangeText()}</span>
            <span className="mx-1">·</span>
            <span>{getGuestsText()}</span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="flex items-center h-12 border border-gray-200 dark:border-gray-700 rounded-full shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
      <button 
        className="h-full px-4 rounded-l-full font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors truncate max-w-[120px]"
        onClick={() => openSearchModal('location')}
      >
        {location}
      </button>
      <button 
        className="h-full px-4 font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors whitespace-nowrap"
        onClick={() => openSearchModal('dates')}
      >
        {getDateRangeText()}
      </button>
      <button 
        className="h-full pl-4 pr-2 rounded-r-full flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        onClick={() => openSearchModal('guests')}
      >
        <span className="text-sm text-gray-500 dark:text-gray-400 font-normal whitespace-nowrap">
          {getGuestsText()}
        </span>
        <div className="ml-2 bg-[#FF385C] p-2 rounded-full text-white">
          <Search className="h-4 w-4" />
        </div>
      </button>
    </div>
  );
};

export default SearchBar;