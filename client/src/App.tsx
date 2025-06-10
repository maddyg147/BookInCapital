import { Switch, Route, Redirect, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SearchProvider } from "./context/SearchContext";
import { CurrencyProvider } from "./context/CurrencyContext";

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import NotFound from "@/pages/not-found";
import Home from "./pages/Home";
import PropertyDetails from "./pages/PropertyDetails";
import Admin from "./pages/Admin";
import AdminListings from "./pages/AdminListings";
import AdminBookings from "./pages/AdminBookings";
import AdminReviews from "./pages/AdminReviews";
import AdminSettings from "./pages/AdminSettings";
import Help from "./pages/Help";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Careers from "./pages/Careers";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import AuthModal from "./components/auth/AuthModal";
import SearchModal from "./components/search/SearchModal";
import { toast } from "@/hooks/use-toast";

// Protected route component for admin-only access
const ProtectedAdminRoute = ({ component: Component, ...rest }: any) => {
  const { isAuthenticated, isAdmin, setShowAuthModal, setAuthView } = useAuth();
  const [, setLocation] = useLocation();
  
  // Check if this is a direct access URL with the bypass parameter
  const urlParams = new URLSearchParams(window.location.search);
  const directAdminAccess = urlParams.get('directAdmin') === 'true';
  
  if (directAdminAccess) {
    // Special direct admin access
    console.log("Using direct admin access bypass on frontend");
    return <Component {...rest} />;
  }
  
  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    setTimeout(() => {
      setAuthView('login');
      setShowAuthModal(true);
      toast({
        title: "Authentication Required",
        description: "Please login to access the admin area",
      });
    }, 0);
    return <Redirect to="/" />;
  }
  
  if (!isAdmin) {
    // Redirect if authenticated but not admin
    toast({
      title: "Access Denied",
      description: "You don't have permission to access the admin area",
      variant: "destructive"
    });
    return <Redirect to="/" />;
  }
  
  return <Component {...rest} />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SearchProvider>
            <CurrencyProvider>
              <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-grow">
                  <Switch>
                    <Route path="/" component={Home} />
                    <Route path="/property/:id" component={PropertyDetails} />
                    <Route path="/help" component={Help} />
                    <Route path="/contact" component={Contact} />
                    <Route path="/about" component={About} />
                    <Route path="/careers" component={Careers} />
                    <Route path="/privacy" component={Privacy} />
                    <Route path="/terms" component={Terms} />
                    <Route path="/admin">
                      {(params) => <ProtectedAdminRoute component={Admin} params={params} />}
                    </Route>
                    <Route path="/admin/listings">
                      {(params) => <ProtectedAdminRoute component={AdminListings} params={params} />}
                    </Route>
                    <Route path="/admin/bookings">
                      {(params) => <ProtectedAdminRoute component={AdminBookings} params={params} />}
                    </Route>
                    <Route path="/admin/reviews">
                      {(params) => <ProtectedAdminRoute component={AdminReviews} params={params} />}
                    </Route>
                    <Route path="/admin/settings">
                      {(params) => <ProtectedAdminRoute component={AdminSettings} params={params} />}
                    </Route>
                    <Route component={NotFound} />
                  </Switch>
                </main>
                <Footer />
                <AuthModal />
                <SearchModal />
                <Toaster />
              </div>
            </CurrencyProvider>
          </SearchProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
