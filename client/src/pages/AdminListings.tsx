import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import AdminLayout from '@/components/admin/AdminLayout';
import NewListingForm from '@/components/admin/NewListingForm';
import { apiRequest } from '@/lib/queryClient';
import { Property } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Edit, Trash2, Plus } from 'lucide-react';

const AdminListings = () => {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [directAccess, setDirectAccess] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  
  useEffect(() => {
    // Check for direct admin access from URL
    const urlParams = new URLSearchParams(window.location.search);
    const directAdminAccess = urlParams.get('directAdmin') === 'true';
    setDirectAccess(directAdminAccess);
    
    // Only redirect if not using direct access AND not admin
    if (!authLoading && (!isAuthenticated || !isAdmin) && !directAdminAccess) {
      navigate('/');
    }
  }, [isAuthenticated, isAdmin, authLoading, navigate]);

  const { data: properties, isLoading: propertiesLoading, error } = useQuery<Property[]>({
    queryKey: directAccess ? ['/api/properties', true] : ['/api/properties'],
  });

  const { mutate: deleteProperty, isPending: isDeleting } = useMutation({
    mutationFn: async (propertyId: number) => {
      // Add directAdmin to the URL if in direct access mode
      const url = directAccess ? 
        `/api/properties/${propertyId}?directAdmin=true` : 
        `/api/properties/${propertyId}`;
      return apiRequest('DELETE', url, undefined);
    },
    onSuccess: () => {
      // Make sure to invalidate with the same query key pattern we're using above
      queryClient.invalidateQueries({ 
        queryKey: directAccess ? ['/api/properties', true] : ['/api/properties'] 
      });
      toast({
        title: 'Property deleted',
        description: 'The property has been successfully removed.',
      });
    },
    onError: (error, variables) => {
      // The variables contain the propertyId that was passed to mutate
      const propertyId = variables;
      
      if (error instanceof Error && error.message.includes('401')) {
        // If it's an auth error and we're in direct admin mode, try again with directAdmin explicitly set
        if (directAccess) {
          const url = `/api/properties/${propertyId}?directAdmin=true`;
          apiRequest('DELETE', url, undefined)
            .then(() => {
              queryClient.invalidateQueries({ 
                queryKey: ['/api/properties', true]
              });
              toast({
                title: 'Property deleted',
                description: 'The property has been successfully removed.',
              });
            })
            .catch((err) => {
              toast({
                title: 'Error',
                description: err instanceof Error ? err.message : 'Failed to delete property',
                variant: 'destructive',
              });
            });
        } else {
          toast({
            title: 'Authentication Required',
            description: 'Please login as an admin to perform this action',
            variant: 'destructive',
          });
        }
      } else {
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to delete property',
          variant: 'destructive',
        });
      }
    }
  });

  const handleEdit = (property: Property) => {
    setSelectedProperty(property);
    setIsCreateMode(false);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedProperty(null);
    setIsCreateMode(true);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      deleteProperty(id);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
  };

  return (
    <AdminLayout title="Manage Listings">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">All Properties</h2>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Property
          </Button>
        </div>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-red-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">Failed to load properties</h3>
            <p className="text-gray-500 dark:text-gray-300">
              {error instanceof Error ? error.message : 'An unknown error occurred'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Bedrooms</TableHead>
                  <TableHead>Bathrooms</TableHead>
                  <TableHead>Max Guests</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {propertiesLoading ? (
                  // Loading skeleton
                  Array(5).fill(0).map((_, index) => (
                    <TableRow key={index}>
                      {Array(8).fill(0).map((_, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton className="h-6 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : properties && properties.length > 0 ? (
                  properties.map((property) => (
                    <TableRow key={property.id}>
                      <TableCell>{property.id}</TableCell>
                      <TableCell className="font-medium">{property.title}</TableCell>
                      <TableCell>{property.location}</TableCell>
                      <TableCell>${property.price}</TableCell>
                      <TableCell>{property.bedrooms}</TableCell>
                      <TableCell>{property.bathrooms}</TableCell>
                      <TableCell>{property.maxGuests}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEdit(property)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => handleDelete(property.id)}
                            disabled={isDeleting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-300">No properties found</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Edit/Create Property Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isCreateMode ? 'Add New Property' : 'Edit Property'}
            </DialogTitle>
          </DialogHeader>
          <NewListingForm 
            property={selectedProperty || undefined}
            onSuccess={handleFormSuccess}
            directAdmin={directAccess}
          />
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminListings;
