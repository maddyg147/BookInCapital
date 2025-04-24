import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  Home, 
  CalendarRange, 
  Settings, 
  LogOut,
  Building,
  Star
} from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

const AdminLayout = ({ children, title }: AdminLayoutProps) => {
  const [location] = useLocation();
  const { logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Listings', href: '/admin/listings', icon: Building },
    { name: 'Bookings', href: '/admin/bookings', icon: CalendarRange },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  // Check for direct admin access in URL
  const urlParams = new URLSearchParams(window.location.search);
  const directAdminAccess = urlParams.get('directAdmin') === 'true';

  // Add directAdmin parameter to links if it exists in current URL
  const getHref = (path: string) => {
    return directAdminAccess ? `${path}?directAdmin=true` : path;
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <div className="hidden md:flex md:flex-shrink-0">
          <div className="flex flex-col w-64">
            <div className="flex flex-col h-0 flex-1 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
              <div className="flex items-center h-16 flex-shrink-0 px-4 border-b border-gray-200 dark:border-gray-700">
                <Link href="/">
                  <div className="flex items-center cursor-pointer">
                    <svg className="h-8 w-auto text-primary dark:text-primary" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L2 9.5l1 1L12 5l9 5.5 1-1L12 2zm0 3L4 9.5V20h16V9.5L12 5z"/>
                    </svg>
                    <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">
                      Book In Capital
                    </span>
                  </div>
                </Link>
              </div>
              <div className="flex-1 flex flex-col overflow-y-auto">
                <nav className="flex-1 px-2 py-4 space-y-1">
                  {navigation.map((item) => {
                    // More specific matching to avoid highlighting multiple items
                    const isActive = 
                      // Exact match for dashboard
                      (item.href === '/admin' && (location === '/admin' || location === '/admin/')) || 
                      // For other pages, check if it's the current section
                      (item.href !== '/admin' && location.startsWith(item.href));
                    return (
                      <Link key={item.name} href={getHref(item.href)}>
                        <div
                          className={cn(
                            isActive
                              ? 'bg-gray-100 dark:bg-gray-700 text-primary dark:text-white'
                              : 'text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700',
                            'group flex items-center px-2 py-2 text-sm font-medium rounded-md cursor-pointer'
                          )}
                        >
                          <item.icon
                            className={cn(
                              isActive
                                ? 'text-primary dark:text-white'
                                : 'text-gray-400 dark:text-gray-300 group-hover:text-gray-500 dark:group-hover:text-gray-200',
                              'mr-3 h-5 w-5'
                            )}
                            aria-hidden="true"
                          />
                          {item.name}
                        </div>
                      </Link>
                    );
                  })}
                </nav>
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-4">
                    <Link href="/">
                      <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white cursor-pointer">
                        <Home className="h-5 w-5 mr-2" />
                        Back to site
                      </div>
                    </Link>
                  </div>
                  <button
                    onClick={() => logout()}
                    className="mt-3 flex items-center text-sm font-medium text-gray-600 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                  >
                    <LogOut className="h-5 w-5 mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main content */}
        <div className="flex flex-col w-0 flex-1 overflow-hidden">
          <main className="flex-1 relative overflow-y-auto focus:outline-none">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                <div className="flex justify-between items-center mb-6">
                  <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{title}</h1>
                  <div className="md:hidden">
                    <Link href="/">
                      <div className="text-gray-600 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white cursor-pointer">
                        <Home className="h-6 w-6" />
                      </div>
                    </Link>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                  {children}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
