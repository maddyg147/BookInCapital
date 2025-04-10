import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface NoHighlightButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  children: React.ReactNode;
}

const NoHighlightButton = forwardRef<HTMLButtonElement, NoHighlightButtonProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn("search-button", className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

NoHighlightButton.displayName = 'NoHighlightButton';

export { NoHighlightButton };