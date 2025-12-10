import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, subDays } from 'date-fns';
import { Booking, User, Property } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { 
  Check, X, MoreHorizontal, AlertTriangle, Search, Filter,
  Calendar, DollarSign, Users, CheckCircle, XCircle, Clock,
  ArrowUpDown, Download, Eye
} from 'lucide-react';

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

type SortField = 'id' | 'checkIn' | 'totalPrice' | 'status';
type SortOrder = 'asc' | 'desc';

const BookingsList = ({ directAdmin = false }: BookingsListProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const preserveDirectAdmin = window.location.search.includes('directAdmin=true');
  
  const { data: bookings, isLoading, error } = useQuery<ExtendedBooking[]>({
    queryKey: ['/api/bookings', { directAdmin }],
    queryFn: async () => {
      if (directAdmin || preserveDirectAdmin) {
        const url = '/api/bookings?directAdmin=true';
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch bookings');
        }
        return response.json() as Promise<ExtendedBooking[]>;
      }
      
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
      const url = directAdmin || preserveDirectAdmin 
        ? `/api/bookings/${id}/status?directAdmin=true`
        : `/api/bookings/${id}/status`;
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update booking status');
      }
      
      return response.json();
    },
    onSuccess: () => {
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

  const filteredAndSortedBookings = useMemo(() => {
    if (!bookings) return [];

    let filtered = [...bookings];

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(booking => {
        const guestName = booking.contactInfo && typeof booking.contactInfo === 'object' && 'name' in booking.contactInfo
          ? (booking.contactInfo.name as string).toLowerCase()
          : '';
        const propertyTitle = booking.property?.title?.toLowerCase() || '';
        return (
          booking.id.toString().includes(search) ||
          guestName.includes(search) ||
          propertyTitle.includes(search)
        );
      });
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter);
    }

    if (dateFilter !== 'all') {
      const now = new Date();
      const cutoffDate = dateFilter === '7d' ? subDays(now, 7) :
                         dateFilter === '30d' ? subDays(now, 30) :
                         dateFilter === '90d' ? subDays(now, 90) : null;
      
      if (cutoffDate) {
        filtered = filtered.filter(booking => new Date(booking.checkIn) >= cutoffDate);
      }
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'id':
          comparison = a.id - b.id;
          break;
        case 'checkIn':
          comparison = new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime();
          break;
        case 'totalPrice':
          comparison = a.totalPrice - b.totalPrice;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [bookings, searchTerm, statusFilter, dateFilter, sortField, sortOrder]);

  const stats = useMemo(() => {
    if (!bookings) return { total: 0, confirmed: 0, pending: 0, cancelled: 0, revenue: 0 };
    return {
      total: bookings.length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      pending: bookings.filter(b => b.status === 'pending').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      revenue: bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + b.totalPrice, 0),
    };
  }, [bookings]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Confirmed
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-amber-600 border-amber-600">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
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
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="stat-total-bookings">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Bookings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-confirmed">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.confirmed}</p>
                <p className="text-xs text-muted-foreground">Confirmed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-pending">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-revenue">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10 text-primary">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">${stats.revenue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by booking ID, guest name, or property..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-bookings"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]" data-testid="filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[150px]" data-testid="filter-date">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={() => handleSort('id')}
                      data-testid="sort-id"
                    >
                      ID
                      <ArrowUpDown className="ml-1 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={() => handleSort('checkIn')}
                      data-testid="sort-checkin"
                    >
                      Check In
                      <ArrowUpDown className="ml-1 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={() => handleSort('totalPrice')}
                      data-testid="sort-total"
                    >
                      Total
                      <ArrowUpDown className="ml-1 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={() => handleSort('status')}
                      data-testid="sort-status"
                    >
                      Status
                      <ArrowUpDown className="ml-1 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array(5).fill(0).map((_, index) => (
                    <TableRow key={index}>
                      {Array(9).fill(0).map((_, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton className="h-6 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredAndSortedBookings.length > 0 ? (
                  filteredAndSortedBookings.map((booking) => (
                    <TableRow key={booking.id} data-testid={`booking-row-${booking.id}`}>
                      <TableCell className="font-medium">#{booking.id}</TableCell>
                      <TableCell>
                        <Link href={`/property/${booking.propertyId}`} className="text-primary hover:underline">
                          {booking.property?.title || `Property #${booking.propertyId}`}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {booking.contactInfo ? (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="cursor-help">
                                  <div className="font-medium">
                                    {typeof booking.contactInfo === 'object' && 'name' in booking.contactInfo 
                                      ? booking.contactInfo.name as string 
                                      : 'Guest'}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {typeof booking.contactInfo === 'object' && 'email' in booking.contactInfo 
                                      ? booking.contactInfo.email as string 
                                      : ''}
                                  </div>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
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
                                    <div className="mt-2">
                                      <div className="font-medium">Special Requests:</div>
                                      <div className="text-xs italic">
                                        {(booking.contactInfo.specialRequests as string) || 'None'}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <span>
                            {booking.user?.name || booking.user?.username || `User #${booking.userId}`}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {booking.checkIn ? 
                          format(new Date(booking.checkIn), 'MMM dd, yyyy') : 
                          'N/A'}
                      </TableCell>
                      <TableCell>
                        {booking.checkOut ? 
                          format(new Date(booking.checkOut), 'MMM dd, yyyy') : 
                          'N/A'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          {booking.guests}
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">${booking.totalPrice.toLocaleString()}</TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {booking.status === 'pending' && (
                            <>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="icon"
                                      variant="outline"
                                      className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                      disabled={isPending}
                                      onClick={() => updateBookingStatus({ id: booking.id, status: 'confirmed' })}
                                      data-testid={`button-confirm-${booking.id}`}
                                    >
                                      <Check className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Confirm booking</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="icon"
                                      variant="outline"
                                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                      disabled={isPending}
                                      onClick={() => updateBookingStatus({ id: booking.id, status: 'cancelled' })}
                                      data-testid={`button-cancel-${booking.id}`}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Cancel booking</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`menu-booking-${booking.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/property/${booking.propertyId}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Property
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                disabled={booking.status === 'confirmed' || isPending}
                                onClick={() => updateBookingStatus({ id: booking.id, status: 'confirmed' })}
                              >
                                <Check className="mr-2 h-4 w-4" />
                                Confirm Booking
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                disabled={booking.status === 'cancelled' || isPending}
                                onClick={() => updateBookingStatus({ id: booking.id, status: 'cancelled' })}
                                className="text-red-600"
                              >
                                <X className="mr-2 h-4 w-4" />
                                Cancel Booking
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-12">
                      <div className="flex flex-col items-center gap-2">
                        <Calendar className="h-12 w-12 text-muted-foreground" />
                        <p className="text-lg font-medium">No bookings found</p>
                        <p className="text-sm text-muted-foreground">
                          {searchTerm || statusFilter !== 'all' || dateFilter !== 'all' 
                            ? 'Try adjusting your filters'
                            : 'Bookings will appear here once guests make reservations'}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center text-sm text-muted-foreground">
        <p>Showing {filteredAndSortedBookings.length} of {bookings?.length || 0} bookings</p>
      </div>
    </div>
  );
};

export default BookingsList;
