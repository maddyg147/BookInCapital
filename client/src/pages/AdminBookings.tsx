import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import AdminLayout from '@/components/admin/AdminLayout';
import BookingsList from '@/components/admin/BookingsList';
import { useAuth } from '@/hooks/useAuth';

const AdminBookings = () => {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [directAccess, setDirectAccess] = useState(false);
  
  useEffect(() => {
    // Check for direct admin access from URL
    const urlParams = new URLSearchParams(window.location.search);
    const directAdminAccess = urlParams.get('directAdmin') === 'true';
    console.log("Direct admin access in bookings page:", directAdminAccess);
    setDirectAccess(directAdminAccess);
    
    // Only redirect if not using direct access AND not admin
    if (!authLoading && (!isAuthenticated || !isAdmin) && !directAdminAccess) {
      navigate('/');
    }
  }, [isAuthenticated, isAdmin, authLoading, navigate]);
  
  return (
    <AdminLayout title="Manage Bookings">
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">All Bookings</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View and manage all bookings across all properties
          </p>
          {directAccess && (
            <p className="text-blue-500 text-sm mt-1">
              Using direct admin access
            </p>
          )}
        </div>
        
        <BookingsList directAdmin={directAccess} />
      </div>
    </AdminLayout>
  );
};

export default AdminBookings;
