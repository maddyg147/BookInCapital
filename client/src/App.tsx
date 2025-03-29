import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import NotFound from "@/pages/not-found";
import Home from "./pages/Home";
import PropertyDetails from "./pages/PropertyDetails";
import Admin from "./pages/Admin";
import AdminListings from "./pages/AdminListings";
import AdminBookings from "./pages/AdminBookings";
import AuthModal from "./components/auth/AuthModal";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/property/:id" component={PropertyDetails} />
                <Route path="/admin" component={Admin} />
                <Route path="/admin/listings" component={AdminListings} />
                <Route path="/admin/bookings" component={AdminBookings} />
                <Route component={NotFound} />
              </Switch>
            </main>
            <Footer />
            <AuthModal />
            <Toaster />
          </div>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
