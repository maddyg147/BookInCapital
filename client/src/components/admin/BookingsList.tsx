import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';
import { Booking, User, Property } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { Check, X, MoreHorizontal, AlertTriangle } from 'lucide-react';

interface ExtendedBooking extends Booking {
  property?: Property;
  user?: User;
}

interface BookingsListProps {
  directAdmin?: boolean;
}

const BookingsList = ({ directAdmin = false }: BookingsListProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading, error } = useQuery<ExtendedBooking[]>({
    queryKey: ['/api/bookings'],
    queryFn: async () => {
      if (directAdmin) {
        // Use direct admin access for API requests
        console.log("Using direct admin access for bookings API");
        try {
          const response = await fetch('/api/bookings?directAdmin=true');
          console.log('Bookings API response status:', response.status);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('Bookings API error:', errorText);
            throw new Error(`Failed to fetch bookings: ${errorText}`);
          }
          
          const data = await response.json();
          console.log('Bookings data received:', data.length ? `${data.length} bookings` : 'No bookings');
          return data;
        } catch (err) {
          console.error('Bookings API fetch error:', err);
          throw err;
        }
      }
      // Default query function
      const response = await fetch('/api/bookings', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    }
  });

  const { mutate: updateBookingStatus, isPending } = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      if (directAdmin) {
        // Use direct admin access for API requests
        const url = `/api/bookings/${id}/status?directAdmin=true`;
        const response = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        if (!response.ok) throw new Error('Failed to update booking status');
        return response;
      }
      return apiRequest('PUT', `/api/bookings/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      toast({
        title: 'Booking updated',
        description: 'The booking status has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update booking',
        variant: 'destructive',
      });
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-500">Confirmed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  if (error) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium">Failed to load bookings</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          There was an error loading the booking data. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Property</TableHead>
            <TableHead>Guest</TableHead>
            <TableHead>Check In</TableHead>
            <TableHead>Check Out</TableHead>
            <TableHead>Guests</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            // Loading skeleton
            Array(5).fill(0).map((_, index) => (
              <TableRow key={index}>
                {Array(9).fill(0).map((_, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton className="h-6 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : bookings && bookings.length > 0 ? (
            bookings.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell className="font-medium">#{booking.id}</TableCell>
                <TableCell>
                  <Link href={`/property/${booking.propertyId}`}>
                    <a className="text-primary hover:underline">
                      {booking.property?.title || `Property #${booking.propertyId}`}
                    </a>
                  </Link>
                </TableCell>
                <TableCell>{booking.user?.name || booking.user?.username || `User #${booking.userId}`}</TableCell>
                <TableCell>{format(new Date(booking.checkIn), 'MMM dd, yyyy')}</TableCell>
                <TableCell>{format(new Date(booking.checkOut), 'MMM dd, yyyy')}</TableCell>
                <TableCell>{booking.guests}</TableCell>
                <TableCell>${booking.totalPrice}</TableCell>
                <TableCell>{getStatusBadge(booking.status)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        disabled={booking.status === 'confirmed' || isPending}
                        onClick={() => updateBookingStatus({ id: booking.id, status: 'confirmed' })}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Confirm
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        disabled={booking.status === 'cancelled' || isPending}
                        onClick={() => updateBookingStatus({ id: booking.id, status: 'cancelled' })}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No bookings found</p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default BookingsList;
