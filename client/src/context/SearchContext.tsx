import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useLocation } from 'wouter';

interface SearchContextType {
  location: string;
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  isSearchModalOpen: boolean;
  activeTab: 'location' | 'dates' | 'guests';
  
  // Methods
  setLocation: (location: string) => void;
  setCheckIn: (date: Date | null) => void;
  setCheckOut: (date: Date | null) => void;
  setGuests: (guests: number) => void;
  openSearchModal: (tab?: 'location' | 'dates' | 'guests') => void;
  closeSearchModal: () => void;
  setActiveTab: (tab: 'location' | 'dates' | 'guests') => void;
  resetSearch: () => void;
  applySearch: () => void;
  
  // Filter clearing methods
  clearLocation: () => void;
  clearDates: () => void;
  clearGuests: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider = ({ children }: { children: ReactNode }) => {
  // State for search parameters
  const [location, setLocation] = useState<string>('Anywhere');
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState<number>(1);
  
  // State for modal control
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'location' | 'dates' | 'guests'>('location');
  const [, navigate] = useLocation();

  // Open modal with optional starting tab
  const openSearchModal = (tab: 'location' | 'dates' | 'guests' = 'location') => {
    setActiveTab(tab);
    setIsSearchModalOpen(true);
  };

  // Close modal
  const closeSearchModal = () => {
    setIsSearchModalOpen(false);
  };

  // Reset search params to defaults
  const resetSearch = () => {
    setLocation('Anywhere');
    setCheckIn(null);
    setCheckOut(null);
    setGuests(1);
  };

  // Clear individual filters
  const clearLocation = () => setLocation('Anywhere');
  const clearDates = () => {
    setCheckIn(null);
    setCheckOut(null);
  };
  const clearGuests = () => setGuests(1);

  // Apply search and close modal
  const applySearch = () => {
    // Close the search modal
    closeSearchModal();
    
    // Log the search parameters
    console.log('Search applied with:', {
      location,
      checkIn,
      checkOut,
      guests
    });

    // Navigate to home page to see filtered results
    // If we're not already on the home page
    navigate('/');
  };

  const contextValue: SearchContextType = {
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
    openSearchModal,
    closeSearchModal,
    setActiveTab,
    resetSearch,
    applySearch,
    clearLocation,
    clearDates,
    clearGuests
  };

  return (
    <SearchContext.Provider value={contextValue}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};