import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Menu, User, Globe } from "lucide-react";

const Header = () => {
  const { theme, setTheme, isDarkMode } = useTheme();
  const { user, isAuthenticated, isAdmin, logout, setShowAuthModal, setAuthView } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [location, navigate] = useLocation();

  // Track scroll for mobile search bar visibility
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = () => {
    setAuthView('login');
    setShowAuthModal(true);
  };

  const handleRegister = () => {
    setAuthView('register');
    setShowAuthModal(true);
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/">
              <div className="flex items-center cursor-pointer">
                <svg className="h-9 w-auto text-[#FF385C]" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.267 3.42-6.414 3.62l-.28.019-.267.006C5.377 31 2.5 28.584 2.5 24.522l.005-.469c.026-.928.23-1.768.83-3.244l.216-.524c.966-2.298 6.083-12.989 7.707-16.034C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.329 1.607 3.9 3.543 3.9 1.4 0 3.323-.957 5.155-2.83l.644-.647.743.776c2.001 2.091 3.944 2.7 5.377 2.7 1.879 0 3.5-1.526 3.5-3.9 0-.48-.142-1.085-.493-1.958l-.127-.297c-.932-2.126-5.063-10.741-6.13-12.773l-.617-1.256c-.917-1.677-1.732-2.214-2.971-2.214z" />
                </svg>
                <span className="ml-2 text-[#FF385C] text-xl font-bold hidden sm:inline">Book In Capital</span>
              </div>
            </Link>
          </div>

          {/* Search Bar (Desktop) - Centered */}
          <div className="hidden md:block search-bar-wrapper">
            <div className="flex items-center h-12 border border-gray-200 dark:border-gray-700 rounded-full shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
              <button 
                className="h-full px-4 rounded-l-full font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                onClick={() => {}} // This would be connected to a destination search modal
              >
                Anywhere
              </button>
              <button 
                className="h-full px-4 font-medium text-sm border-r border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                onClick={() => {}} // This would be connected to a date picker
              >
                Any week
              </button>
              <button 
                className="h-full pl-4 pr-2 rounded-r-full flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                onClick={() => {}} // This would be connected to a guests selector
              >
                <span className="text-sm text-gray-500 dark:text-gray-400 font-normal">Add guests</span>
                <div className="ml-2 bg-gray-800 dark:bg-gray-700 p-2 rounded-full text-white">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </button>
            </div>
          </div>

          {/* Right navigation */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Host link */}
            <a className="hidden md:flex items-center text-sm font-medium px-3 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              Become a Host
            </a>
            
            {/* Globe icon */}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hidden md:flex"
            >
              <Globe className="h-5 w-5" />
            </Button>
            
            {/* Dark mode toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(isDarkMode ? "light" : "dark")}
              className="rounded-full"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            
            {/* Profile dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center space-x-2 border border-gray-300 dark:border-gray-700 rounded-full p-1 pl-3 hover:shadow-md transition">
                  <Menu className="h-4 w-4" />
                  <div className="h-8 w-8 bg-gray-500 dark:bg-gray-700 rounded-full flex items-center justify-center text-white">
                    <User className="h-5 w-5" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-2">
                {isAuthenticated ? (
                  <>
                    <DropdownMenuLabel>Hi, {user?.name || user?.username}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => {}}>
                      My bookings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {}}>
                      Account settings
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Admin</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigate("/admin")}>
                          Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/admin/listings")}>
                          Manage Listings
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/admin/bookings")}>
                          Manage Bookings
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => logout()}>
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem onClick={handleLogin} className="font-medium">
                      Login
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleRegister}>
                      Sign up
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      Host your home
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      Help Center
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Mobile search bar (appears when scrolled) */}
      <div className={`md:hidden ${isScrolled ? 'block' : 'hidden'} sticky top-20 z-40 bg-white dark:bg-gray-900 px-4 py-3 shadow-sm`}>
        <button 
          className="w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition"
          onClick={() => {}} // This would open a mobile search modal
        >
          <svg className="h-4 w-4 text-gray-800 dark:text-gray-200 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium">Where to?</span>
            <div className="flex text-xs text-gray-500 dark:text-gray-400">
              <span>Anywhere</span>
              <span className="mx-1">·</span>
              <span>Any week</span>
              <span className="mx-1">·</span>
              <span>Add guests</span>
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Header;
