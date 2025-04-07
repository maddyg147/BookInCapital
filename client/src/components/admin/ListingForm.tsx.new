import { useState, useRef, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { insertPropertySchema, Property } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Upload, X, Image as ImageIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

// Max number of images allowed
const MAX_IMAGES = 5;

// Extend the property schema for the form
const formSchema = insertPropertySchema
  .extend({
    // Keep images as string array for compatibility, but allow empty array
    images: z.array(z.string()).default([])
  });

type FormValues = z.infer<typeof formSchema>;

interface ListingFormProps {
  property?: Property;
  onSuccess?: () => void;
  directAdmin?: boolean;
}

const AMENITY_OPTIONS = [
  "Wifi",
  "Kitchen",
  "TV",
  "Washer",
  "Free parking",
  "Air conditioning",
  "Pool",
  "Hot tub",
  "Gym",
  "Workspace",
  "Smoking allowed",
  "Pets allowed"
];

const CATEGORY_OPTIONS = [
  "Beach",
  "Mountain",
  "City",
  "Countryside",
  "Lakefront",
  "Cabin",
  "Tiny home",
  "Villa",
  "Apartment",
  "Design",
  "OMG!"
];

const ListingForm = ({ property, onSuccess, directAdmin }: ListingFormProps) => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!property;

  // State for managing uploaded images and loading state
  const [uploadedImages, setUploadedImages] = useState<string[]>(property?.images || []);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultValues: FormValues = {
    title: property?.title || '',
    description: property?.description || '',
    location: property?.location || '',
    price: property?.price || 100,
    bedrooms: property?.bedrooms || 1,
    bathrooms: property?.bathrooms || 1,
    maxGuests: property?.maxGuests || 2,
    amenities: property?.amenities || [],
    categories: property?.categories || [],
    latitude: property?.latitude || '',
    longitude: property?.longitude || '',
    images: property?.images || [], // Use existing images if editing
  };

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  // Handle image upload
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    // Check if adding new files exceeds the limit
    if (uploadedImages.length + files.length > MAX_IMAGES) {
      toast({
        title: "Too many images",
        description: `You can upload a maximum of ${MAX_IMAGES} images.`,
        variant: "destructive",
      });
      return;
    }
    
    // Show loading state
    setIsProcessingImages(true);
    
    const newImages: string[] = [];
    
    // Process each file
    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        if (e.target?.result) {
          // Convert file to data URL
          const dataUrl = e.target.result.toString();
          
          // Add the data URL to our images array
          newImages.push(dataUrl);
          
          // Check if all images have been processed
          if (newImages.length === files.length) {
            // Update state with all images (existing + new)
            const allImages = [...uploadedImages, ...newImages];
            setUploadedImages(allImages);
            form.setValue('images', allImages);
            setIsProcessingImages(false);
          }
        }
      };
      
      reader.onerror = () => {
        toast({
          title: "Image upload error",
          description: `Failed to process image ${file.name}`,
          variant: "destructive",
        });
        setIsProcessingImages(false);
      };
      
      // Start reading the file
      reader.readAsDataURL(file);
    });
    
    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  // Remove an image at the specified index
  const removeImage = (index: number) => {
    const newImages = [...uploadedImages];
    newImages.splice(index, 1);
    setUploadedImages(newImages);
    form.setValue('images', newImages);
  };

  // Check for directAdmin parameter in URL or via props
  const currentUrl = window.location.href;
  const hasDirectAdmin = directAdmin || currentUrl.includes('directAdmin=true');
  
  // Mutation for saving the property
  const { mutate: saveProperty, isPending } = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      // Add directAdmin parameter if it exists
      const directAdminParam = hasDirectAdmin ? '?directAdmin=true' : '';
      
      if (isEditing) {
        return apiRequest('PUT', `/api/properties/${property.id}${directAdminParam}`, data);
      } else {
        return apiRequest('POST', `/api/properties${directAdminParam}`, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/properties'] });
      toast({
        title: isEditing ? "Property updated" : "Property created",
        description: isEditing 
          ? `${form.getValues().title} has been updated successfully.`
          : `${form.getValues().title} has been added to your listings.`,
      });
      if (onSuccess) {
        onSuccess();
      } else {
        // Maintain the directAdmin parameter when navigating
        navigate(hasDirectAdmin ? '/admin/listings?directAdmin=true' : '/admin/listings');
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save property",
        variant: "destructive",
      });
    }
  });

  // Form submission handler
  const onSubmit = (data: FormValues) => {
    // Ensure we're using the latest uploaded images
    const formData = {
      ...data,
      images: uploadedImages
    };
    
    // Check for large payloads
    const jsonPayload = JSON.stringify(formData);
    const payloadSizeMB = (jsonPayload.length / 1024 / 1024).toFixed(2);
    
    if (parseFloat(payloadSizeMB) > 10) {
      toast({
        title: "Warning: Large payload",
        description: `The data size is ${payloadSizeMB} MB, which might cause issues with saving.`,
        variant: "destructive",
      });
    }
    
    // Submit the form data
    saveProperty(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Property title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="City, Country" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude (optional)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. 34.0522" 
                    {...field} 
                    value={field.value || ''}
                  />
                </FormControl>
                <FormDescription>
                  Precise latitude for map display
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude (optional)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. -118.2437" 
                    {...field} 
                    value={field.value || ''}
                  />
                </FormControl>
                <FormDescription>
                  Precise longitude for map display
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your property" 
                  className="min-h-[120px]" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price per night ($)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    {...field} 
                    onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="bedrooms"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bedrooms</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  defaultValue={field.value.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select bedrooms" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="bathrooms"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bathrooms</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  defaultValue={field.value.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select bathrooms" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="maxGuests"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Maximum Guests</FormLabel>
              <Select 
                onValueChange={(value) => field.onChange(parseInt(value))}
                defaultValue={field.value.toString()}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select max guests" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Images</FormLabel>
              <FormDescription>
                Upload up to {MAX_IMAGES} images of your property.
              </FormDescription>
              
              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                multiple
                className="hidden"
              />
              
              {/* Upload button */}
              <div className="flex flex-col gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-24 border-dashed"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadedImages.length >= MAX_IMAGES || isProcessingImages}
                >
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    {isProcessingImages ? (
                      <>
                        <Loader2 className="h-8 w-8 mb-2 animate-spin" />
                        <span>Processing images...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 mb-2" />
                        <span>Click to upload images</span>
                      </>
                    )}
                    <span className="text-xs mt-1">
                      {uploadedImages.length}/{MAX_IMAGES} images
                    </span>
                  </div>
                </Button>
                
                {/* Image preview */}
                {uploadedImages.length > 0 && (
                  <ScrollArea className="h-44 w-full rounded-md border">
                    <div className="flex gap-2 p-4">
                      {uploadedImages.map((img, index) => (
                        <div key={index} className="relative group">
                          <div className="w-32 h-32 rounded-md overflow-hidden">
                            <img 
                              src={img} 
                              alt={`Property image ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeImage(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
                
                {uploadedImages.length === 0 && (
                  <div className="flex items-center justify-center h-16 rounded-md border border-dashed text-muted-foreground">
                    <ImageIcon className="h-5 w-5 mr-2" />
                    <span>No images uploaded</span>
                  </div>
                )}
              </div>
              
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="space-y-4">
          <FormLabel>Amenities</FormLabel>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {AMENITY_OPTIONS.map((amenity) => (
              <FormField
                key={amenity}
                control={form.control}
                name="amenities"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value?.includes(amenity)}
                        onCheckedChange={(checked) => {
                          const currentValues = field.value || [];
                          return checked
                            ? field.onChange([...currentValues, amenity])
                            : field.onChange(currentValues.filter(value => value !== amenity));
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {amenity}
                    </FormLabel>
                  </FormItem>
                )}
              />
            ))}
          </div>
        </div>
        
        <div className="space-y-4">
          <FormLabel>Categories</FormLabel>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {CATEGORY_OPTIONS.map((category) => (
              <FormField
                key={category}
                control={form.control}
                name="categories"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value?.includes(category)}
                        onCheckedChange={(checked) => {
                          const currentValues = field.value || [];
                          return checked
                            ? field.onChange([...currentValues, category])
                            : field.onChange(currentValues.filter(value => value !== category));
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {category}
                    </FormLabel>
                  </FormItem>
                )}
              />
            ))}
          </div>
        </div>
        
        <div className="pt-4 flex justify-end space-x-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate(hasDirectAdmin ? '/admin/listings?directAdmin=true' : '/admin/listings')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Update Property' : 'Create Property'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ListingForm;