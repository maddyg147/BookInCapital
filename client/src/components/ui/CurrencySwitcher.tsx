import React from 'react';
import { Currency, useCurrency } from '@/context/CurrencyContext';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { RefreshCw } from 'lucide-react';

interface CurrencySwitcherProps {
  className?: string;
  showExchangeInfo?: boolean;
}

export function CurrencySwitcher({ className, showExchangeInfo = false }: CurrencySwitcherProps) {
  const { currency, setCurrency, isLoading, lastUpdated, refreshRates, convertPrice } = useCurrency();

  const handleValueChange = (value: string) => {
    if (value === 'USD' || value === 'PKR') {
      setCurrency(value as Currency);
    }
  };

  const formatLastUpdated = (date: Date | null) => {
    if (!date) return 'Never updated';
    
    // For today, show time only
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // For yesterday
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // For older dates
    return date.toLocaleDateString([], { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`${className} flex items-center gap-2`}>
      <ToggleGroup
        type="single"
        size="sm"
        value={currency}
        onValueChange={handleValueChange}
        variant="outline"
        className="border rounded-md"
      >
        <ToggleGroupItem value="USD" className="text-xs px-2 py-1">
          USD
        </ToggleGroupItem>
        <ToggleGroupItem value="PKR" className="text-xs px-2 py-1">
          PKR
        </ToggleGroupItem>
      </ToggleGroup>
      
      {showExchangeInfo && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7" 
                onClick={() => refreshRates()}
                disabled={isLoading}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="sr-only">Refresh exchange rates</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1">
                <p className="text-xs font-medium">
                  1 USD = {convertPrice(1).toFixed(2)} PKR
                </p>
                <p className="text-xs text-gray-500">
                  Last updated: {formatLastUpdated(lastUpdated)}
                </p>
                <p className="text-xs text-gray-400">Click to refresh</p>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
}