import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// iOS safari specific inline styles for preventing tap highlight
const getIosFixStyles = () => ({
  WebkitTapHighlightColor: 'rgba(0,0,0,0)',
  WebkitTouchCallout: 'none',
  WebkitUserSelect: 'none' as any,
  userSelect: 'none' as any,
  WebkitAppearance: 'none' as any,
  touchAction: 'manipulation' as any,
  transform: 'translateZ(0)' as any,
  willChange: 'transform' as any,
  cursor: 'pointer' as any
});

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
        style={getIosFixStyles()}
        onTouchStart={(e) => {
          // This helps prevent the tap highlight on iOS Safari
          e.preventDefault();
          if (props.onTouchStart) {
            props.onTouchStart(e);
          }
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

NoHighlightButton.displayName = 'NoHighlightButton';

export { NoHighlightButton };