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
import { Input } from "@/components/ui/input";
import { Sun, Moon, Menu, User } from "lucide-react";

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
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-20 md:h-24">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center">
              <svg className="h-8 w-auto text-primary dark:text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 9.5l1 1L12 5l9 5.5 1-1L12 2zm0 3L4 9.5V20h16V9.5L12 5z"/>
              </svg>
              <span className="ml-2 text-xl font-bold text-gray-700 dark:text-white">Book In Capital</span>
            </a>
          </Link>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex items-center justify-center flex-1 max-w-sm mx-4">
            <div className="relative w-full">
              <button className="w-full flex items-center justify-between text-left px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-full shadow-sm hover:shadow-md transition-shadow duration-200 bg-white dark:bg-gray-800">
                <span className="font-medium truncate">Anywhere</span>
                <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                <span className="font-medium truncate">Any week</span>
                <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                <span className="text-gray-400 dark:text-gray-500 truncate">Add guests</span>
                <div className="ml-2 flex-shrink-0 bg-primary p-2 rounded-full text-white">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </button>
            </div>
          </div>

          {/* Right navigation */}
          <div className="flex items-center space-x-4">
            {/* Book a stay button */}
            <button className="hidden md:flex items-center text-sm font-medium px-3 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              Book a stay
            </button>
            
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
                <Button variant="outline" className="flex items-center space-x-2 border border-gray-300 dark:border-gray-700 rounded-full p-1 pl-3">
                  <Menu className="h-4 w-4" />
                  <div className="h-8 w-8 bg-gray-500 dark:bg-gray-700 rounded-full flex items-center justify-center text-white">
                    <User className="h-5 w-5" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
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
                    <DropdownMenuItem onClick={handleLogin}>
                      Login
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleRegister}>
                      Sign up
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
        <button className="w-full flex items-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm hover:shadow-md transition">
          <svg className="h-4 w-4 text-gray-500 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
