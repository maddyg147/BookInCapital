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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { Check, X, MoreHorizontal, AlertTriangle } from 'lucide-react';

interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  country: string;
  specialRequests?: string;
}

interface ExtendedBooking extends Omit<Booking, 'contactInfo'> {
  property?: Property;
  user?: User;
  contactInfo: ContactInfo | Record<string, any> | null;
}

interface BookingsListProps {
  directAdmin?: boolean;
}

const BookingsList = ({ directAdmin = false }: BookingsListProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Access the query pathname to preserve the URL parameters
  const preserveDirectAdmin = window.location.search.includes('directAdmin=true');
  
  const { data: bookings, isLoading, error } = useQuery<ExtendedBooking[]>({
    queryKey: ['/api/bookings', { directAdmin }],
    queryFn: async () => {
      if (directAdmin || preserveDirectAdmin) {
        // Use direct admin access for API requests
        console.log("Using direct admin access for bookings API", { directAdmin, preserveDirectAdmin });
        try {
          // Make sure the URL parameter is included
          const url = '/api/bookings?directAdmin=true';
          console.log("Fetching bookings from:", url);
          
          // Important: Don't use fetch directly, use apiRequest from queryClient
          // which handles errors consistently
          const response = await fetch(url);
          if (!response.ok) {
            const errorText = await response.text();
            console.error('Bookings API error:', errorText);
            throw new Error(`Failed to fetch bookings: ${errorText}`);
          }
          
          const data = await response.json() as ExtendedBooking[];
          console.log('Bookings data received:', data.length ? `${data.length} bookings` : 'No bookings');
          return data;
        } catch (err) {
          console.error('Bookings API fetch error:', err);
          throw err;
        }
      }
      
      // Default query function - use fetch directly for better error handling
      const response = await fetch('/api/bookings', { credentials: 'include' });
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required');
        }
        throw new Error('Failed to fetch bookings');
      }
      return response.json() as Promise<ExtendedBooking[]>;
    }
  });

  const { mutate: updateBookingStatus, isPending } = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      if (directAdmin || preserveDirectAdmin) {
        // Use direct admin access for API requests
        const url = `/api/bookings/${id}/status?directAdmin=true`;
        console.log("Updating booking status with direct admin:", url);
        
        // Use fetch directly for more control
        const response = await fetch(url, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Update booking status error:', errorText);
          throw new Error(`Failed to update booking: ${errorText}`);
        }
        
        return response.json();
      }
      
      // Default approach - use fetch with credentials
      const response = await fetch(`/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required');
        }
        throw new Error('Failed to update booking status');
      }
      
      return response.json();
    },
    onSuccess: () => {
      console.log("Successfully updated booking, invalidating cache");
      // Invalidate all '/api/bookings' queries, regardless of their second parameter
      queryClient.invalidateQueries({ 
        queryKey: ['/api/bookings'], 
        exact: false 
      });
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
        <p className="text-gray-500 dark:text-gray-300 mt-2">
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
                <TableCell className="font-medium dark:text-white">#{booking.id}</TableCell>
                <TableCell>
                  <Link href={`/property/${booking.propertyId}`} className="text-primary dark:text-primary-foreground hover:underline">
                    {booking.property?.title || `Property #${booking.propertyId}`}
                  </Link>
                </TableCell>
                <TableCell>
                  {booking.contactInfo ? (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="cursor-help">
                            <div className="font-medium dark:text-white">
                              {typeof booking.contactInfo === 'object' && 'name' in booking.contactInfo 
                                ? booking.contactInfo.name as string 
                                : 'Guest'}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-300">
                              {typeof booking.contactInfo === 'object' && 'email' in booking.contactInfo 
                                ? booking.contactInfo.email as string 
                                : ''}
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="space-y-1 p-1">
                            <div className="font-bold">Contact Information</div>
                            {typeof booking.contactInfo === 'object' && 'name' in booking.contactInfo && (
                              <div>Name: {booking.contactInfo.name as string}</div>
                            )}
                            {typeof booking.contactInfo === 'object' && 'email' in booking.contactInfo && (
                              <div>Email: {booking.contactInfo.email as string}</div>
                            )}
                            {typeof booking.contactInfo === 'object' && 'phone' in booking.contactInfo && (
                              <div>Phone: {booking.contactInfo.phone as string}</div>
                            )}
                            {typeof booking.contactInfo === 'object' && 'country' in booking.contactInfo && (
                              <div>Country: {booking.contactInfo.country as string}</div>
                            )}
                            {typeof booking.contactInfo === 'object' && 'specialRequests' in booking.contactInfo && (
                              <div>
                                <div>Special Requests:</div>
                                <div className="text-xs italic dark:text-gray-300">
                                  {(booking.contactInfo.specialRequests as string) || 'None'}
                                </div>
                              </div>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    <span className="dark:text-white">
                      {booking.user?.name || booking.user?.username || `User #${booking.userId}`}
                    </span>
                  )}
                </TableCell>
                <TableCell className="dark:text-white">
                  {booking.checkIn ? 
                    new Date(booking.checkIn).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : 
                    'N/A'}
                </TableCell>
                <TableCell className="dark:text-white">
                  {booking.checkOut ? 
                    new Date(booking.checkOut).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : 
                    'N/A'}
                </TableCell>
                <TableCell className="dark:text-white">{booking.guests}</TableCell>
                <TableCell className="dark:text-white">${booking.totalPrice}</TableCell>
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
                <p className="text-gray-500 dark:text-gray-300">No bookings found</p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default BookingsList;
