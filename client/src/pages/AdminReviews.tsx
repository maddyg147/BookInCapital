import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Review, Property } from '@shared/schema';
import { Trash2, Edit, Loader2, Plus, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from '@/components/ui/card';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { SimpleUpload } from '@/components/admin/SimpleUpload';
import { formatDate } from '@/lib/utils';
import { useLocation } from 'wouter';

interface AdminReviewsProps {
  directAdmin?: boolean;
}

const AdminReviews = ({ directAdmin = false }: AdminReviewsProps) => {
  const [location] = useLocation();
  // Check URL for directAdmin parameter
  const urlParams = new URLSearchParams(window.location.search);
  const isDirectAdmin = directAdmin || urlParams.get('directAdmin') === 'true';
  
  // Log the directAdmin state for debugging
  useEffect(() => {
    console.log("Admin Reviews Component: directAdmin prop =", directAdmin);
    console.log("Admin Reviews Component: URL parameter =", urlParams.get('directAdmin'));
    console.log("Admin Reviews Component: isDirectAdmin =", isDirectAdmin);
  }, [directAdmin, isDirectAdmin]);
  
  const { toast } = useToast();
  const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
  const [isEditReviewOpen, setIsEditReviewOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<string>("");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    userName: '',
    userImage: '',
  });
  const [uploadedUserImage, setUploadedUserImage] = useState<string>('');

  // Create a helper function for API requests with directAdmin parameter
  const makeApiRequest = async (method: string, url: string, body?: any) => {
    console.log("Is direct admin mode:", isDirectAdmin);
    const urlWithParams = isDirectAdmin ? `${url}${url.includes('?') ? '&' : '?'}directAdmin=true` : url;
    console.log(`Making ${method} request to ${urlWithParams}`);
    return apiRequest(method, urlWithParams, body);
  };

  // Fetch all properties for the select dropdown
  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ['/api/properties', isDirectAdmin],
    queryFn: async () => {
      const response = await makeApiRequest('GET', '/api/properties');
      const jsonData = await response.json();
      return jsonData as Property[];
    },
  });

  // Fetch all reviews for the selected property
  const { data: reviews = [], isLoading: isLoadingReviews, refetch: refetchReviews } = useQuery<Review[]>({
    queryKey: ['/api/properties', selectedProperty, 'reviews', isDirectAdmin],
    queryFn: async () => {
      if (!selectedProperty) return [];
      const response = await makeApiRequest('GET', `/api/properties/${selectedProperty}/reviews`);
      const jsonData = await response.json();
      return jsonData as Review[];
    },
    enabled: !!selectedProperty,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    if (name === 'property') {
      setSelectedProperty(value);
    } else if (name === 'rating') {
      setFormData(prev => ({ ...prev, rating: parseInt(value) }));
    }
  };
  
  const handleImageUploaded = (image: string) => {
    setUploadedUserImage(image);
    setFormData(prev => ({ ...prev, userImage: image }));
  };

  const handleAddReview = async () => {
    if (!selectedProperty) {
      toast({
        title: "Error",
        description: "Please select a property",
        variant: "destructive"
      });
      return;
    }

    try {
      await makeApiRequest(
        'POST',
        '/api/reviews',
        {
          propertyId: parseInt(selectedProperty),
          userId: 1, // Assuming admin user ID is 1, adjust as needed
          rating: formData.rating,
          comment: formData.comment,
          userName: formData.userName || 'Admin',
          userImage: formData.userImage,
        }
      );

      toast({
        title: "Success",
        description: "Review added successfully",
      });

      setIsAddReviewOpen(false);
      setFormData({
        rating: 5,
        comment: '',
        userName: '',
        userImage: '',
      });
      setUploadedUserImage('');

      // Invalidate the query to refresh the reviews list
      queryClient.invalidateQueries({ queryKey: ['/api/properties', selectedProperty, 'reviews', isDirectAdmin] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add review",
        variant: "destructive"
      });
    }
  };

  const handleEditReview = async () => {
    if (!selectedReview) return;

    try {
      await makeApiRequest(
        'PATCH', 
        `/api/reviews/${selectedReview.id}`, 
        {
          rating: formData.rating,
          comment: formData.comment,
          userName: formData.userName,
          userImage: formData.userImage,
        }
      );

      toast({
        title: "Success",
        description: "Review updated successfully",
      });

      setIsEditReviewOpen(false);
      setUploadedUserImage('');
      // Invalidate the query to refresh the reviews list
      queryClient.invalidateQueries({ queryKey: ['/api/properties', selectedProperty, 'reviews', isDirectAdmin] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update review",
        variant: "destructive"
      });
    }
  };

  const handleDeleteReview = async () => {
    if (!selectedReview) return;

    try {
      await makeApiRequest(
        'DELETE',
        `/api/reviews/${selectedReview.id}`
      );

      toast({
        title: "Success",
        description: "Review deleted successfully",
      });

      setIsDeleteConfirmOpen(false);
      // Invalidate the query to refresh the reviews list
      queryClient.invalidateQueries({ queryKey: ['/api/properties', selectedProperty, 'reviews', isDirectAdmin] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete review",
        variant: "destructive"
      });
    }
  };

  const openEditDialog = (review: Review) => {
    setSelectedReview(review);
    setFormData({
      rating: review.rating,
      comment: review.comment,
      userName: review.userName,
      userImage: review.userImage || '',
    });
    setIsEditReviewOpen(true);
  };

  const openDeleteDialog = (review: Review) => {
    setSelectedReview(review);
    setIsDeleteConfirmOpen(true);
  };

  // Find property details by ID
  const getPropertyById = (id: number): Property | undefined => {
    return properties?.find((property: Property) => property.id === id);
  };

  return (
    <AdminLayout title="Manage Reviews">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1">
            <h3 className="text-xl font-medium">Property Reviews</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Manage reviews for your properties
            </p>
          </div>
          <Dialog open={isAddReviewOpen} onOpenChange={setIsAddReviewOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Add Review</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg overflow-y-auto max-h-[85vh]">
              <DialogHeader>
                <DialogTitle>Add New Review</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="property">Property</Label>
                  <Select
                    onValueChange={(value) => handleSelectChange('property', value)}
                    value={selectedProperty}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a property" />
                    </SelectTrigger>
                    <SelectContent>
                      {properties?.map((property: Property) => (
                        <SelectItem key={property.id} value={property.id.toString()}>
                          {property.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="rating">Rating</Label>
                  <Select
                    onValueChange={(value) => handleSelectChange('rating', value)}
                    defaultValue="5"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a rating" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <SelectItem key={rating} value={rating.toString()}>
                          {rating} {rating === 1 ? 'Star' : 'Stars'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="userName">User Name</Label>
                  <Input
                    id="userName"
                    name="userName"
                    value={formData.userName}
                    onChange={handleInputChange}
                    placeholder="Enter user name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="userImage">Upload User Image (optional)</Label>
                  <div className="max-w-full overflow-hidden">
                    <SimpleUpload 
                      singleImage={true}
                      onSingleImageUploaded={handleImageUploaded}
                      onImagesUploaded={() => {}}
                      maxImages={1}
                    />
                  </div>
                  {formData.userImage && (
                    <div className="mt-2">
                      <div className="h-16 w-16 rounded-full overflow-hidden">
                        <img src={formData.userImage} alt="User" className="h-full w-full object-cover" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="comment">Review Comment</Label>
                  <Textarea
                    id="comment"
                    name="comment"
                    value={formData.comment}
                    onChange={handleInputChange}
                    placeholder="Enter review comment"
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddReviewOpen(false)}>Cancel</Button>
                <Button onClick={handleAddReview}>Add Review</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-6">
          <Label htmlFor="propertyFilter">Filter by Property</Label>
          <Select
            onValueChange={(value) => setSelectedProperty(value)}
            value={selectedProperty}
          >
            <SelectTrigger className="w-full sm:w-[300px]">
              <SelectValue placeholder="Select a property" />
            </SelectTrigger>
            <SelectContent>
              {properties?.map((property: Property) => (
                <SelectItem key={property.id} value={property.id.toString()}>
                  {property.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoadingReviews ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !selectedProperty ? (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">
            Select a property to view its reviews
          </div>
        ) : reviews?.length === 0 ? (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">
            No reviews found for this property
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews?.map((review: Review) => (
              <Card key={review.id} className="p-4">
                <div className="flex justify-between">
                  <div className="flex items-center mb-2">
                    <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden mr-3">
                      {review.userImage ? (
                        <img src={review.userImage} alt={review.userName} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium">{review.userName}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(review.date || new Date())}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${index < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mt-2 mb-4">{review.comment}</p>
                <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between items-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Property: <span className="font-medium text-gray-700 dark:text-gray-300">
                      {getPropertyById(review.propertyId)?.title || `Property #${review.propertyId}`}
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 dark:text-blue-400"
                      onClick={() => openEditDialog(review)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 dark:text-red-400"
                      onClick={() => openDeleteDialog(review)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Review Dialog */}
        <Dialog open={isEditReviewOpen} onOpenChange={setIsEditReviewOpen}>
          <DialogContent className="max-w-lg overflow-y-auto max-h-[85vh]">
            <DialogHeader>
              <DialogTitle>Edit Review</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="rating">Rating</Label>
                <Select
                  onValueChange={(value) => handleSelectChange('rating', value)}
                  defaultValue={formData.rating.toString()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a rating" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} {rating === 1 ? 'Star' : 'Stars'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="userName">User Name</Label>
                <Input
                  id="userName"
                  name="userName"
                  value={formData.userName}
                  onChange={handleInputChange}
                  placeholder="Enter user name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="userImage">Upload User Image (optional)</Label>
                <div className="max-w-full overflow-hidden">
                  <SimpleUpload 
                    singleImage={true}
                    onSingleImageUploaded={handleImageUploaded}
                    onImagesUploaded={() => {}}
                    maxImages={1}
                  />
                </div>
                {formData.userImage && (
                  <div className="mt-2">
                    <div className="h-16 w-16 rounded-full overflow-hidden">
                      <img src={formData.userImage} alt="User" className="h-full w-full object-cover" />
                    </div>
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="comment">Review Comment</Label>
                <Textarea
                  id="comment"
                  name="comment"
                  value={formData.comment}
                  onChange={handleInputChange}
                  placeholder="Enter review comment"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditReviewOpen(false)}>Cancel</Button>
              <Button onClick={handleEditReview}>Update Review</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p>Are you sure you want to delete this review? This action cannot be undone.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeleteReview}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;