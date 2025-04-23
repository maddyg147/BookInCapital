import React from 'react';
import { Currency, useCurrency } from '@/context/CurrencyContext';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface CurrencySwitcherProps {
  className?: string;
}

export function CurrencySwitcher({ className }: CurrencySwitcherProps) {
  const { currency, setCurrency } = useCurrency();

  const handleValueChange = (value: string) => {
    if (value === 'USD' || value === 'PKR') {
      setCurrency(value as Currency);
    }
  };

  return (
    <div className={className}>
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
    </div>
  );
}