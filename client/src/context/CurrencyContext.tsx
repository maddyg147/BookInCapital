import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define available currencies
export type Currency = 'USD' | 'PKR';

// Default fallback exchange rates in case API is unavailable
const DEFAULT_EXCHANGE_RATES = {
  USD: 1,
  PKR: 279.85 // Updated fallback rate (January 2025)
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

  // Fetch latest exchange rates from multiple APIs for reliability
  const fetchExchangeRates = async () => {
    try {
      setIsLoading(true);
      
      // Try multiple APIs for better reliability
      const apis = [
        'https://api.exchangerate-api.com/v4/latest/USD',
        'https://api.fxratesapi.com/latest?base=USD&symbols=PKR',
        'https://open.er-api.com/v6/latest/USD'
      ];
      
      let success = false;
      
      for (const apiUrl of apis) {
        try {
          console.log(`Trying exchange rate API: ${apiUrl}`);
          const response = await fetch(apiUrl);
          
          if (!response.ok) {
            console.log(`API ${apiUrl} failed with status: ${response.status}`);
            continue;
          }
          
          const data = await response.json();
          console.log(`API ${apiUrl} response:`, data);
          
          // Handle different API response formats
          let pkrRate;
          if (data.rates && data.rates.PKR) {
            pkrRate = data.rates.PKR;
          } else if (data.conversion_rates && data.conversion_rates.PKR) {
            pkrRate = data.conversion_rates.PKR;
          } else {
            console.log(`No PKR rate found in response from ${apiUrl}`);
            continue;
          }
          
          // Update exchange rates with API data
          setExchangeRates({
            USD: 1,
            PKR: pkrRate
          });
          
          // Set last updated timestamp
          setLastUpdated(new Date());
          
          // Store in localStorage with timestamp for future sessions
          localStorage.setItem('exchangeRates', JSON.stringify({
            rates: {
              USD: 1,
              PKR: pkrRate
            },
            timestamp: new Date().toISOString(),
            source: apiUrl
          }));
          
          console.log(`Successfully fetched exchange rate: 1 USD = ${pkrRate} PKR from ${apiUrl}`);
          success = true;
          break;
          
        } catch (apiError) {
          console.log(`API ${apiUrl} error:`, apiError);
          continue;
        }
      }
      
      if (!success) {
        throw new Error('All exchange rate APIs failed');
      }
      
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      
      // Try to load from localStorage if available
      const storedRates = localStorage.getItem('exchangeRates');
      if (storedRates) {
        try {
          const parsedRates = JSON.parse(storedRates);
          setExchangeRates(parsedRates.rates);
          setLastUpdated(new Date(parsedRates.timestamp));
          console.log('Loaded exchange rates from localStorage:', parsedRates.rates);
        } catch (parseError) {
          console.error('Error parsing stored rates:', parseError);
        }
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
    
    // Set up a timer to refresh rates every 4 hours for real-time accuracy
    const refreshInterval = setInterval(fetchExchangeRates, 4 * 60 * 60 * 1000);
    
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