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
  CheckCircle, XCircle, AlertCircle, Eye, Home, Sparkles, BarChart3,
  Activity, Zap, Target, Award
} from 'lucide-react';
import { Booking, Property, Review } from '@shared/schema';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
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

const CHART_COLORS = {
  primary: '#6366f1',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
};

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
    { name: 'Confirmed', value: stats.confirmedBookings, color: CHART_COLORS.success },
    { name: 'Pending', value: stats.pendingBookings, color: CHART_COLORS.warning },
    { name: 'Cancelled', value: stats.cancelledBookings, color: CHART_COLORS.danger },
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
      .slice(0, 6)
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

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-4">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {entry.name}: {entry.name.includes('Revenue') ? `$${entry.value.toLocaleString()}` : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
        
        {/* Hero Section with Glassmorphism */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 p-8 lg:p-10">
          {/* Background decorative elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-br from-white/5 to-transparent" />
          </div>
          
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-white/80 text-sm font-medium uppercase tracking-wider">Performance Dashboard</span>
                </div>
                <h1 className="text-3xl lg:text-4xl font-bold text-white tracking-tight" data-testid="dashboard-title">
                  Welcome back, Admin
                </h1>
                <p className="text-white/70 text-lg max-w-xl">
                  Here's what's happening with your properties today.
                </p>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <Select value={dateRange} onValueChange={(v: '7d' | '30d' | '90d' | 'all') => setDateRange(v)}>
                  <SelectTrigger className="w-[160px] bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20 transition-colors" data-testid="date-range-filter">
                    <SelectValue placeholder="Date range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="all">All time</SelectItem>
                  </SelectContent>
                </Select>
                
                {stats.pendingBookings > 0 && (
                  <Badge className="bg-amber-500/90 hover:bg-amber-500 text-white border-0 py-2 px-4 shadow-lg shadow-amber-500/25">
                    <Bell className="h-4 w-4 mr-2 animate-pulse" />
                    {stats.pendingBookings} pending
                  </Badge>
                )}
              </div>
            </div>

            {/* Hero Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-500/20 rounded-lg">
                    <DollarSign className="h-5 w-5 text-emerald-300" />
                  </div>
                  <span className="text-white/70 text-sm font-medium">Revenue</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-24 bg-white/20" />
                ) : (
                  <>
                    <p className="text-2xl lg:text-3xl font-bold text-white tabular-nums">
                      ${stats.totalRevenue.toLocaleString()}
                    </p>
                    {revenueChange && (
                      <div className={`flex items-center mt-2 text-sm ${Number(revenueChange) >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {Number(revenueChange) >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                        {Math.abs(Number(revenueChange))}% vs last period
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-300" />
                  </div>
                  <span className="text-white/70 text-sm font-medium">Bookings</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 bg-white/20" />
                ) : (
                  <>
                    <p className="text-2xl lg:text-3xl font-bold text-white tabular-nums">{stats.totalBookings}</p>
                    {bookingsChange && (
                      <div className={`flex items-center mt-2 text-sm ${Number(bookingsChange) >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {Number(bookingsChange) >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                        {Math.abs(Number(bookingsChange))}% vs last period
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-violet-500/20 rounded-lg">
                    <Building className="h-5 w-5 text-violet-300" />
                  </div>
                  <span className="text-white/70 text-sm font-medium">Properties</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 bg-white/20" />
                ) : (
                  <>
                    <p className="text-2xl lg:text-3xl font-bold text-white tabular-nums">{stats.totalProperties}</p>
                    <p className="text-white/50 text-sm mt-2">Active listings</p>
                  </>
                )}
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-cyan-500/20 rounded-lg">
                    <Target className="h-5 w-5 text-cyan-300" />
                  </div>
                  <span className="text-white/70 text-sm font-medium">Occupancy</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 bg-white/20" />
                ) : (
                  <>
                    <p className="text-2xl lg:text-3xl font-bold text-white tabular-nums">{occupancyRate}%</p>
                    <div className="mt-3">
                      <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500"
                          style={{ width: `${occupancyRate}%` }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/listings/new">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5" data-testid="button-add-property">
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </Button>
          </Link>
          <Link href="/admin/bookings">
            <Button variant="outline" className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 hover:-translate-y-0.5" data-testid="button-view-bookings">
              <Calendar className="h-4 w-4 mr-2" />
              View All Bookings
            </Button>
          </Link>
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow duration-300" data-testid="chart-revenue-trend">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-indigo-500" />
                  Revenue Trend
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Revenue and bookings over time</p>
              </div>
            </div>
            
            {isLoading ? (
              <Skeleton className="h-[280px] w-full rounded-xl" />
            ) : revenueChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={revenueChartData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.success} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={CHART_COLORS.success} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `$${value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke={CHART_COLORS.success} 
                    strokeWidth={2.5}
                    fill="url(#revenueGradient)"
                    name="Revenue"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke={CHART_COLORS.primary} 
                    strokeWidth={2.5}
                    fill="url(#bookingsGradient)"
                    name="Bookings"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex flex-col items-center justify-center text-gray-400">
                <BarChart3 className="h-12 w-12 mb-3 opacity-50" />
                <p>No booking data available</p>
              </div>
            )}
          </div>

          {/* Status Pie Chart */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow duration-300" data-testid="chart-booking-status">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="h-5 w-5 text-violet-500" />
                Booking Status
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Current distribution</p>
            </div>
            
            {isLoading ? (
              <Skeleton className="h-[220px] w-full rounded-xl" />
            ) : statusChartData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} className="drop-shadow-sm" />
                      ))}
                    </Pie>
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg px-3 py-2">
                              <p className="text-sm font-medium" style={{ color: data.color }}>{data.name}: {data.value}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-6 mt-4">
                  {statusChartData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{item.name}</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[220px] flex flex-col items-center justify-center text-gray-400">
                <Activity className="h-12 w-12 mb-3 opacity-50" />
                <p>No bookings yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow duration-300" data-testid="recent-activity">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Recent Activity
              </h3>
              <Link href="/admin/bookings">
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950">
                  View all
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {isLoading ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div 
                    key={activity.id} 
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className={`p-2.5 rounded-xl shadow-sm ${
                      activity.type === 'confirmed' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 
                      activity.type === 'cancelled' ? 'bg-rose-100 dark:bg-rose-900/30' : 
                      'bg-amber-100 dark:bg-amber-900/30'
                    }`}>
                      {activity.type === 'confirmed' ? <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> : 
                       activity.type === 'cancelled' ? <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" /> : 
                       <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{activity.message}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{activity.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-white tabular-nums">${activity.amount.toLocaleString()}</p>
                      <Badge 
                        variant="outline" 
                        className={`text-xs mt-1 ${
                          activity.type === 'confirmed' ? 'border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400' : 
                          activity.type === 'cancelled' ? 'border-rose-200 text-rose-700 dark:border-rose-800 dark:text-rose-400' : 
                          'border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-400'
                        }`}
                      >
                        {activity.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </div>

          {/* Top Properties */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow duration-300" data-testid="top-properties">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                Top Performers
              </h3>
              <Link href="/admin/listings">
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950">
                  View all
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {isLoading ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : topProperties.length > 0 ? (
              <div className="space-y-3">
                {topProperties.map((property, index) => (
                  <div 
                    key={property.id} 
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold text-sm shadow-sm ${
                      index === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' :
                      index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                      index === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white' :
                      'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}>
                      #{index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{property.title}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {property.bookingCount} bookings
                        </span>
                        {Number(property.avgRating) > 0 && (
                          <span className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {property.avgRating}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">${property.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Building className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No properties yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Status Cards Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5" data-testid="stat-confirmed-bookings">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">{stats.confirmedBookings}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Confirmed Bookings</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5" data-testid="stat-pending-bookings">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">{stats.pendingBookings}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Pending Approval</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5" data-testid="stat-cancelled-bookings">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg shadow-rose-500/25">
                <XCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">{stats.cancelledBookings}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Cancelled</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
