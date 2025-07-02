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
import { Sun, Moon, Menu, User, ShieldCheck } from "lucide-react";
import SearchBar from '@/components/search/SearchBarNew';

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
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/">
              <div className="flex items-center cursor-pointer group">
                <img 
                  src="/images/logo.png" 
                  alt="Book In Capital Logo" 
                  className="h-12 w-auto transform group-hover:scale-110 transition-all duration-300 group-hover:drop-shadow-lg" 
                />
                <span 
                  className="ml-2 text-xl font-bold hidden sm:inline bg-gradient-to-r from-[#e5c100] to-[#d4af00] bg-clip-text text-transparent group-hover:from-[#d4af00] group-hover:to-[#e5c100] transition-all duration-300"
                >
                  Book In Capital
                </span>
              </div>
            </Link>
          </div>

          {/* Search Bar (Desktop) - Centered */}
          <div className="hidden md:block search-bar-wrapper transform transition-all duration-300 hover:scale-105">
            <SearchBar />
          </div>

          {/* Right navigation */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Admin quick access link */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin?directAdmin=true")}
              className="rounded-full font-semibold text-sm border-gray-300 hover:bg-gradient-to-r hover:from-[#e5c100] hover:to-[#d4af00] hover:text-white dark:border-gray-700 dark:hover:bg-gradient-to-r dark:hover:from-[#e5c100] dark:hover:to-[#d4af00] dark:hover:text-gray-900 flex items-center gap-1.5 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              <ShieldCheck className="h-4 w-4" style={{ color: "#e5c100" }} />
              <span style={{ color: "#e5c100" }}>Admin</span> Access
            </Button>
            
            {/* Dark mode toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(isDarkMode ? "light" : "dark")}
              className="rounded-full transition-all duration-300 transform hover:scale-110 hover:bg-gray-100 dark:hover:bg-gray-800"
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
                        <DropdownMenuLabel className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4" style={{ color: "#e5c100" }} />
                          Admin
                        </DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigate("/admin?directAdmin=true")}>
                          Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/admin/listings?directAdmin=true")}>
                          Manage Listings
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/admin/bookings?directAdmin=true")}>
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
        <SearchBar mobile />
      </div>
    </header>
  );
};

export default Header;
