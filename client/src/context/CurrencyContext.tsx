import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define available currencies
export type Currency = 'USD' | 'PKR';

// Default fallback exchange rates in case API is unavailable
const DEFAULT_EXCHANGE_RATES = {
  USD: 1,
  PKR: 278.25 // Fallback rate if API fetch fails
};

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (price: number) => string;
  convertPrice: (price: number) => number;
  isLoading: boolean;
  lastUpdated: Date | null;
  refreshRates: () => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('USD');
  const [exchangeRates, setExchangeRates] = useState(DEFAULT_EXCHANGE_RATES);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fetch latest exchange rates from ExchangeRate-Host API (free, no API key required)
  const fetchExchangeRates = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('https://api.exchangerate.host/latest?base=USD&symbols=PKR');
      
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates');
      }
      
      const data = await response.json();
      
      // Update exchange rates with API data
      setExchangeRates({
        USD: 1,
        PKR: data.rates.PKR
      });
      
      // Set last updated timestamp
      setLastUpdated(new Date());
      
      // Store in localStorage with timestamp for future sessions
      localStorage.setItem('exchangeRates', JSON.stringify({
        rates: {
          USD: 1,
          PKR: data.rates.PKR
        },
        timestamp: new Date().toISOString()
      }));
      
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      
      // Try to load from localStorage if available
      const storedRates = localStorage.getItem('exchangeRates');
      if (storedRates) {
        const parsedRates = JSON.parse(storedRates);
        setExchangeRates(parsedRates.rates);
        setLastUpdated(new Date(parsedRates.timestamp));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch exchange rates on initial load
  useEffect(() => {
    // First try to load from localStorage to have immediate rates
    const storedRates = localStorage.getItem('exchangeRates');
    if (storedRates) {
      const parsedRates = JSON.parse(storedRates);
      setExchangeRates(parsedRates.rates);
      setLastUpdated(new Date(parsedRates.timestamp));
    }
    
    // Then fetch latest rates from API
    fetchExchangeRates();
    
    // Set up a timer to refresh rates once every 24 hours
    const refreshInterval = setInterval(fetchExchangeRates, 24 * 60 * 60 * 1000);
    
    return () => clearInterval(refreshInterval);
  }, []);

  // Convert price from USD to selected currency
  const convertPrice = (priceInUSD: number): number => {
    return priceInUSD * exchangeRates[currency];
  };

  // Format price with currency symbol
  const formatPrice = (price: number): string => {
    const convertedPrice = convertPrice(price);
    
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(convertedPrice);
    } else if (currency === 'PKR') {
      return new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
      }).format(convertedPrice);
    }
    
    return `$${convertedPrice.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ 
      currency, 
      setCurrency, 
      formatPrice, 
      convertPrice, 
      isLoading, 
      lastUpdated,
      refreshRates: fetchExchangeRates
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}