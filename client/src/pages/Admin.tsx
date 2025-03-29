import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import AdminLayout from '@/components/admin/AdminLayout';
import Dashboard from '@/components/admin/Dashboard';

const Admin = () => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [directAccess, setDirectAccess] = useState(false);

  useEffect(() => {
    // Check for direct admin access from URL
    const urlParams = new URLSearchParams(window.location.search);
    const directAdminAccess = urlParams.get('directAdmin') === 'true';
    setDirectAccess(directAdminAccess);
    
    // Only redirect if not using direct access AND not admin
    if (!isLoading && (!isAuthenticated || !isAdmin) && !directAdminAccess) {
      navigate('/');
    }
  }, [isAuthenticated, isAdmin, isLoading, navigate]);

  // Show loading while checking
  if (isLoading && !directAccess) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  // Allow direct access or regular admin access
  if (directAccess || (isAuthenticated && isAdmin)) {
    return (
      <AdminLayout title="Dashboard">
        <Dashboard />
      </AdminLayout>
    );
  }
  
  // Will redirect via the useEffect
  return null;
};

export default Admin;
