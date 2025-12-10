import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Building, Calendar, DollarSign, Users, TrendingUp, TrendingDown, 
  Plus, Download, Bell, Clock, Star, ArrowUpRight, ArrowDownRight,
  CheckCircle, XCircle, AlertCircle, Eye, Home
} from 'lucide-react';
import { Booking, Property, Review } from '@shared/schema';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { format, subDays, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { useState, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Stats {
  totalProperties: number;
  totalBookings: number;
  totalRevenue: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6366f1'];

const Dashboard = () => {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const { data: properties, isLoading: isLoadingProperties } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
  });

  const { data: bookings, isLoading: isLoadingBookings } = useQuery<Booking[]>({
    queryKey: ['/api/bookings'],
  });

  const { data: reviews } = useQuery<Review[]>({
    queryKey: ['/api/reviews'],
  });

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    if (dateRange === 'all') return bookings;
    
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const cutoffDate = subDays(new Date(), days);
    
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.checkIn);
      return bookingDate >= cutoffDate;
    });
  }, [bookings, dateRange]);

  const stats: Stats = useMemo(() => ({
    totalProperties: properties?.length || 0,
    totalBookings: filteredBookings.length,
    totalRevenue: filteredBookings.reduce((sum, booking) => sum + booking.totalPrice, 0),
    pendingBookings: filteredBookings.filter(booking => booking.status === 'pending').length,
    confirmedBookings: filteredBookings.filter(booking => booking.status === 'confirmed').length,
    cancelledBookings: filteredBookings.filter(booking => booking.status === 'cancelled').length,
  }), [properties, filteredBookings]);

  const previousPeriodStats = useMemo(() => {
    if (!bookings) return { totalBookings: 0, totalRevenue: 0 };
    if (dateRange === 'all') return { totalBookings: 0, totalRevenue: 0 };
    
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const startDate = subDays(new Date(), days * 2);
    const endDate = subDays(new Date(), days);
    
    const previousBookings = bookings.filter(booking => {
      const bookingDate = new Date(booking.checkIn);
      return bookingDate >= startDate && bookingDate < endDate;
    });
    
    return {
      totalBookings: previousBookings.length,
      totalRevenue: previousBookings.reduce((sum, b) => sum + b.totalPrice, 0),
    };
  }, [bookings, dateRange]);

  const revenueChange = previousPeriodStats.totalRevenue > 0 
    ? ((stats.totalRevenue - previousPeriodStats.totalRevenue) / previousPeriodStats.totalRevenue * 100).toFixed(1)
    : null;

  const bookingsChange = previousPeriodStats.totalBookings > 0
    ? ((stats.totalBookings - previousPeriodStats.totalBookings) / previousPeriodStats.totalBookings * 100).toFixed(1)
    : null;

  const revenueChartData = useMemo(() => {
    if (!bookings) return [];
    
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : dateRange === '90d' ? 90 : 365;
    const data: { date: string; revenue: number; bookings: number }[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'MMM dd');
      
      const dayBookings = bookings.filter(booking => {
        const bookingDate = new Date(booking.checkIn);
        return format(bookingDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
      });
      
      data.push({
        date: dateStr,
        revenue: dayBookings.reduce((sum, b) => sum + b.totalPrice, 0),
        bookings: dayBookings.length,
      });
    }
    
    if (days > 30) {
      const aggregated: { date: string; revenue: number; bookings: number }[] = [];
      for (let i = 0; i < data.length; i += 7) {
        const chunk = data.slice(i, i + 7);
        aggregated.push({
          date: chunk[0].date,
          revenue: chunk.reduce((sum, d) => sum + d.revenue, 0),
          bookings: chunk.reduce((sum, d) => sum + d.bookings, 0),
        });
      }
      return aggregated;
    }
    
    return data;
  }, [bookings, dateRange]);

  const statusChartData = useMemo(() => [
    { name: 'Confirmed', value: stats.confirmedBookings, color: '#10b981' },
    { name: 'Pending', value: stats.pendingBookings, color: '#f59e0b' },
    { name: 'Cancelled', value: stats.cancelledBookings, color: '#ef4444' },
  ].filter(d => d.value > 0), [stats]);

  const topProperties = useMemo(() => {
    if (!properties || !bookings) return [];
    
    const reviewsData = reviews ?? [];
    
    const propertyStats = properties.map(property => {
      const propertyBookings = bookings.filter(b => b.propertyId === property.id);
      const revenue = propertyBookings.reduce((sum, b) => sum + b.totalPrice, 0);
      const propertyReviews = reviewsData.filter(r => r.propertyId === property.id);
      const avgRating = propertyReviews.length > 0
        ? propertyReviews.reduce((sum, r) => sum + r.rating, 0) / propertyReviews.length
        : 0;
      
      return {
        ...property,
        bookingCount: propertyBookings.length,
        revenue,
        avgRating: avgRating.toFixed(1),
      };
    });
    
    return propertyStats.sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [properties, bookings, reviews]);

  const recentActivity = useMemo(() => {
    if (!bookings) return [];
    
    return [...bookings]
      .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
      .slice(0, 8)
      .map(booking => {
        const contact = booking.contactInfo as { name?: string } | null;
        return {
          id: booking.id,
          type: booking.status,
          message: `Booking #${booking.id} - ${contact?.name || 'Guest'}`,
          date: format(new Date(booking.checkIn), 'MMM dd, yyyy'),
          amount: booking.totalPrice,
        };
      });
  }, [bookings]);

  const isLoading = isLoadingProperties || isLoadingBookings;

  const occupancyRate = useMemo(() => {
    if (!properties || !bookings || properties.length === 0) return 0;
    const activeBookings = bookings.filter(b => b.status === 'confirmed').length;
    return Math.min(100, Math.round((activeBookings / properties.length) * 100));
  }, [properties, bookings]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="dashboard-title">Dashboard Overview</h1>
          <p className="text-muted-foreground">Monitor your property business performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={(v: '7d' | '30d' | '90d' | 'all') => setDateRange(v)}>
            <SelectTrigger className="w-[140px]" data-testid="date-range-filter">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/listings/new">
          <Button data-testid="button-add-property">
            <Plus className="h-4 w-4 mr-2" />
            Add Property
          </Button>
        </Link>
        <Link href="/admin/bookings">
          <Button variant="outline" data-testid="button-view-bookings">
            <Calendar className="h-4 w-4 mr-2" />
            View Bookings
          </Button>
        </Link>
        {stats.pendingBookings > 0 && (
          <Badge variant="destructive" className="flex items-center gap-1 py-2 px-3">
            <Bell className="h-4 w-4" />
            {stats.pendingBookings} pending approval
          </Badge>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="stat-card-properties">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalProperties}</div>
                <p className="text-xs text-muted-foreground mt-1">Active listings</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="stat-card-bookings">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalBookings}</div>
                {bookingsChange && (
                  <div className={`flex items-center text-xs mt-1 ${Number(bookingsChange) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Number(bookingsChange) >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {Math.abs(Number(bookingsChange))}% vs previous period
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="stat-card-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                {revenueChange && (
                  <div className={`flex items-center text-xs mt-1 ${Number(revenueChange) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Number(revenueChange) >= 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {Math.abs(Number(revenueChange))}% vs previous period
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="stat-card-occupancy">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{occupancyRate}%</div>
                <Progress value={occupancyRate} className="mt-2 h-2" />
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" data-testid="chart-revenue-trend">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Revenue and bookings over time</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : revenueChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fill: 'currentColor' }} />
                  <YAxis className="text-xs" tick={{ fill: 'currentColor' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Revenue ($)"
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    name="Bookings"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No booking data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="chart-booking-status">
          <CardHeader>
            <CardTitle>Booking Status</CardTitle>
            <CardDescription>Distribution by status</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No bookings yet
              </div>
            )}
            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-sm">Confirmed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm">Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm">Cancelled</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="recent-activity">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className={`p-2 rounded-full ${
                      activity.type === 'confirmed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 
                      activity.type === 'cancelled' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 
                      'bg-amber-100 text-amber-600 dark:bg-amber-900/30'
                    }`}>
                      {activity.type === 'confirmed' ? <CheckCircle className="h-4 w-4" /> : 
                       activity.type === 'cancelled' ? <XCircle className="h-4 w-4" /> : 
                       <AlertCircle className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{activity.message}</p>
                      <p className="text-xs text-muted-foreground">{activity.date}</p>
                    </div>
                    <div className="text-sm font-semibold">${activity.amount}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No recent activity</p>
            )}
          </CardContent>
        </Card>

        <Card data-testid="top-properties">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Top Performing Properties
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : topProperties.length > 0 ? (
              <div className="space-y-4">
                {topProperties.map((property, index) => (
                  <div key={property.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{property.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{property.bookingCount} bookings</span>
                        {Number(property.avgRating) > 0 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-1" />
                              {property.avgRating}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-green-600">${property.revenue.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No properties yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card data-testid="stat-confirmed-bookings">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.confirmedBookings}</p>
                <p className="text-sm text-muted-foreground">Confirmed Bookings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-pending-bookings">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingBookings}</p>
                <p className="text-sm text-muted-foreground">Pending Approval</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-cancelled-bookings">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-red-100 text-red-600 dark:bg-red-900/30">
                <XCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.cancelledBookings}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
