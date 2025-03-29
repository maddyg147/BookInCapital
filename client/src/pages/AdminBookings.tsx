import AdminLayout from '@/components/admin/AdminLayout';
import BookingsList from '@/components/admin/BookingsList';

const AdminBookings = () => {
  return (
    <AdminLayout title="Manage Bookings">
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">All Bookings</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View and manage all bookings across all properties
          </p>
        </div>
        
        <BookingsList />
      </div>
    </AdminLayout>
  );
};

export default AdminBookings;
