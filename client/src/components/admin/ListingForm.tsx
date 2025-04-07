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
    console.log("📸 handleFileChange called");
    
    const files = e.target.files;
    console.log("📸 Files:", files ? files.length : 0, "available");
    
    if (!files || files.length === 0) {
      console.log("📸 No files selected, returning early");
      return;
    }
    
    // Check if adding new files exceeds the limit
    if (uploadedImages.length + files.length > MAX_IMAGES) {
      console.log("📸 Too many images:", uploadedImages.length, "existing +", files.length, "new would exceed limit of", MAX_IMAGES);
      toast({
        title: "Too many images",
        description: `You can upload a maximum of ${MAX_IMAGES} images.`,
        variant: "destructive",
      });
      return;
    }
    
    // Log existing images
    console.log("📸 Current images in state:", uploadedImages.length);
    
    // Show loading state
    console.log("📸 Setting processing state to true");
    setIsProcessingImages(true);
    
    const newImages: string[] = [];
    let completedFiles = 0;
    
    try {
      // Process each file
      console.log(`📸 Starting to process ${files.length} files`);
      
      Array.from(files).forEach((file, index) => {
        console.log(`📸 Processing file ${index + 1}/${files.length}:`, file.name, file.type, file.size);
        
        const reader = new FileReader();
        
        reader.onload = (event) => {
          console.log(`📸 File ${index + 1} loaded successfully`);
          completedFiles++;
          
          try {
            if (event.target?.result) {
              // Convert file to data URL
              const dataUrl = event.target.result.toString();
              console.log(`📸 File ${index + 1} converted to data URL (${dataUrl.substring(0, 50)}...)`);
              
              // Add the data URL to our images array
              newImages.push(dataUrl);
              console.log(`📸 Added file ${index + 1} to newImages array, now contains ${newImages.length} images`);
              
              // Check if all images have been processed
              console.log(`📸 Progress: ${completedFiles}/${files.length} files processed`);
              
              if (completedFiles === files.length) {
                console.log(`📸 All ${files.length} files processed, updating state`);
                
                // Update state with all images (existing + new)
                const allImages = [...uploadedImages, ...newImages];
                console.log(`📸 Setting uploadedImages state with ${allImages.length} total images`);
                setUploadedImages(allImages);
                
                console.log(`📸 Setting form value for 'images' with ${allImages.length} images`);
                form.setValue('images', allImages);
                
                console.log(`📸 Setting processing state to false`);
                setIsProcessingImages(false);
              }
            } else {
              console.error(`📸 ERROR: File ${index + 1} result is null or undefined`);
              setIsProcessingImages(false);
            }
          } catch (err) {
            console.error(`📸 ERROR in onload callback for file ${index + 1}:`, err);
            setIsProcessingImages(false);
          }
        };
        
        reader.onerror = (error) => {
          console.error(`📸 ERROR reading file ${index + 1}:`, error);
          completedFiles++;
          
          toast({
            title: "Image upload error",
            description: `Failed to process image ${file.name}`,
            variant: "destructive",
          });
          
          // If this is the last file (successful or not), reset the processing state
          if (completedFiles === files.length) {
            console.log(`📸 All files processed (with errors), setting processing state to false`);
            setIsProcessingImages(false);
          }
        };
        
        // Start reading the file
        console.log(`📸 Starting to read file ${index + 1} as data URL`);
        reader.readAsDataURL(file);
      });
    } catch (err) {
      console.error("📸 ERROR in main handleFileChange function:", err);
      toast({
        title: "Image upload error",
        description: "An unexpected error occurred during image processing.",
        variant: "destructive",
      });
      setIsProcessingImages(false);
    }
    
    // Reset the file input
    if (fileInputRef.current) {
      console.log("📸 Resetting file input field");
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
              
              {/* Simple visible file input for debugging */}
              <div className="flex flex-col gap-4">
                <div className="p-4 border border-dashed rounded-md">
                  <div className="mb-4 flex flex-col items-center justify-center">
                    {isProcessingImages ? (
                      <>
                        <Loader2 className="h-8 w-8 mb-2 animate-spin" />
                        <span className="text-muted-foreground">Processing images...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 mb-2 text-muted-foreground" />
                        <span className="text-muted-foreground">Select images</span>
                      </>
                    )}
                    <span className="text-xs mt-1 text-muted-foreground">
                      {uploadedImages.length}/{MAX_IMAGES} images
                    </span>
                  </div>
                  
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    multiple
                    className="w-full cursor-pointer"
                    disabled={uploadedImages.length >= MAX_IMAGES || isProcessingImages}
                  />
                </div>
                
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