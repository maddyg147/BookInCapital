import { useState, useRef, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { insertPropertySchema, Property, Category } from '@shared/schema';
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
import { Loader2, X, Image as ImageIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SimpleUpload } from './SimpleUpload';
import LocationPicker from './LocationPicker';

// Images constraints
const MIN_IMAGES = 5;
const MAX_IMAGES = 20;

// Extend the property schema for the form
const formSchema = insertPropertySchema
  .extend({
    // Require minimum of 5 images and maximum of 20
    images: z.array(z.string())
      .min(MIN_IMAGES, `At least ${MIN_IMAGES} images are required`)
      .max(MAX_IMAGES, `Maximum of ${MAX_IMAGES} images allowed`)
      .default([]),
    // Optional videos field (up to 3 videos)
    videos: z.array(z.string())
      .max(3, 'Maximum of 3 videos allowed')
      .optional()
      .default([])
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
  "Dryer", 
  "Free parking",
  "Paid parking",
  "Air conditioning",
  "Heating",
  "Pool",
  "Hot tub",
  "Gym",
  "Elevator",
  "Workspace",
  "Dedicated workspace",
  "Smoking allowed",
  "Pets allowed",
  "Carbon monoxide alarm",
  "Smoke alarm",
  "First aid kit",
  "Fire extinguisher",
  "Private entrance",
  "Patio or balcony",
  "Garden view",
  "Beach access",
  "BBQ grill",
  "Indoor fireplace",
  "Hair dryer",
  "Iron",
  "Coffee maker",
  "Refrigerator",
  "Microwave",
  "Dishwasher",
  "Dishes/silverware",
  "Cooking basics",
  "Private bathroom",
  "Bathtub",
  "Cleaning products",
  "Bed linens",
  "Extra pillows/blankets",
  "Room-darkening shades"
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

  // Fetch categories for dropdown
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // State for managing uploaded media and loading state
  const [uploadedImages, setUploadedImages] = useState<string[]>(property?.images || []);
  const [uploadedVideos, setUploadedVideos] = useState<string[]>(property?.videos || []);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [isProcessingVideos, setIsProcessingVideos] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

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
    videos: property?.videos || [], // Use existing videos if editing
    showLogo: property?.showLogo || false, // Use existing value or default to false
    propertyType: property?.propertyType || 'apartment', // Use existing value or default to apartment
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

      Array.from(files).forEach((file: File, index) => {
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

  // Handle video upload
  const handleVideoChange = (e: ChangeEvent<HTMLInputElement>) => {
    console.log("🎥 handleVideoChange called");

    const files = e.target.files;
    console.log("🎥 Files:", files ? files.length : 0, "available");

    if (!files || files.length === 0) {
      console.log("🎥 No files selected, returning early");
      return;
    }

    // Max 3 videos allowed
    const MAX_VIDEOS = 3;

    // Check if adding new files exceeds the limit
    if (uploadedVideos.length + files.length > MAX_VIDEOS) {
      console.log("🎥 Too many videos:", uploadedVideos.length, "existing +", files.length, "new would exceed limit of", MAX_VIDEOS);
      toast({
        title: "Too many videos",
        description: `You can upload a maximum of ${MAX_VIDEOS} videos.`,
        variant: "destructive",
      });
      return;
    }

    // Log existing videos
    console.log("🎥 Current videos in state:", uploadedVideos.length);

    // Show loading state
    console.log("🎥 Setting processing state to true");
    setIsProcessingVideos(true);

    const newVideos: string[] = [];
    let completedFiles = 0;

    try {
      // Process each file
      console.log(`🎥 Starting to process ${files.length} files`);

      Array.from(files).forEach((file: File, index) => {
        // Check if file is a video
        if (!file.type.startsWith('video/')) {
          console.log(`🎥 File ${index + 1} is not a video:`, file.type);
          toast({
            title: "Invalid file type",
            description: `${file.name} is not a video file.`,
            variant: "destructive",
          });
          completedFiles++;
          return;
        }

        console.log(`🎥 Processing file ${index + 1}/${files.length}:`, file.name, file.type, file.size);

        const reader = new FileReader();

        reader.onload = (event) => {
          console.log(`🎥 File ${index + 1} loaded successfully`);
          completedFiles++;

          try {
            if (event.target?.result) {
              // Convert file to data URL
              const dataUrl = event.target.result.toString();
              console.log(`🎥 File ${index + 1} converted to data URL (${dataUrl.substring(0, 50)}...)`);

              // Add the data URL to our videos array
              newVideos.push(dataUrl);
              console.log(`🎥 Added file ${index + 1} to newVideos array, now contains ${newVideos.length} videos`);

              // Check if all videos have been processed
              console.log(`🎥 Progress: ${completedFiles}/${files.length} files processed`);

              if (completedFiles === files.length) {
                console.log(`🎥 All ${files.length} files processed, updating state`);

                // Update state with all videos (existing + new)
                const allVideos = [...uploadedVideos, ...newVideos];
                console.log(`🎥 Setting uploadedVideos state with ${allVideos.length} total videos`);
                setUploadedVideos(allVideos);

                console.log(`🎥 Setting form value for 'videos' with ${allVideos.length} videos`);
                form.setValue('videos', allVideos);

                console.log(`🎥 Setting processing state to false`);
                setIsProcessingVideos(false);
              }
            } else {
              console.error(`🎥 ERROR: File ${index + 1} result is null or undefined`);
              setIsProcessingVideos(false);
            }
          } catch (err) {
            console.error(`🎥 ERROR in onload callback for file ${index + 1}:`, err);
            setIsProcessingVideos(false);
          }
        };

        reader.onerror = (error) => {
          console.error(`🎥 ERROR reading file ${index + 1}:`, error);
          completedFiles++;

          toast({
            title: "Video upload error",
            description: `Failed to process video ${file.name}`,
            variant: "destructive",
          });

          // If this is the last file (successful or not), reset the processing state
          if (completedFiles === files.length) {
            console.log(`🎥 All files processed (with errors), setting processing state to false`);
            setIsProcessingVideos(false);
          }
        };

        // Start reading the file
        console.log(`🎥 Starting to read file ${index + 1} as data URL`);
        reader.readAsDataURL(file);
      });
    } catch (err) {
      console.error("🎥 ERROR in main handleVideoChange function:", err);
      toast({
        title: "Video upload error",
        description: "An unexpected error occurred during video processing.",
        variant: "destructive",
      });
      setIsProcessingVideos(false);
    }

    // Reset the file input
    if (videoInputRef.current) {
      console.log("🎥 Resetting video input field");
      videoInputRef.current.value = '';
    }
  };

  // Remove a video at the specified index
  const removeVideo = (index: number) => {
    const newVideos = [...uploadedVideos];
    newVideos.splice(index, 1);
    setUploadedVideos(newVideos);
    form.setValue('videos', newVideos);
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
      // Invalidate general properties list
      queryClient.invalidateQueries({ queryKey: ['/api/properties'] });
      
      // Force refetch of property details by invalidating all property related queries
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const queryKey = query.queryKey;
          return Array.isArray(queryKey) && 
                 queryKey.length > 0 && 
                 queryKey[0].toString().includes('/api/properties');
        }
      });
      
      console.log("Cache invalidated for all property-related queries");
      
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
    console.log("ListingForm - Form Data from form:", data);

    // Ensure we're using the latest uploaded media
    const formData = {
      ...data,
      images: uploadedImages,
      videos: uploadedVideos
    };

    console.log("ListingForm - Final formData being sent:", formData);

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

        {/* Location Picker - Interactive Map */}
        <LocationPicker
          value={{
            location: form.watch('location') || '',
            latitude: form.watch('latitude') || '',
            longitude: form.watch('longitude') || '',
          }}
          onChange={(data) => {
            form.setValue('location', data.location);
            form.setValue('latitude', data.latitude);
            form.setValue('longitude', data.longitude);
          }}
        />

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

        <FormField
          control={form.control}
          name="categories.0"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || ''}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories?.filter(cat => cat.active).map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      <div className="flex items-center gap-2">
                        {category.icon && (
                          <img 
                            src={category.icon} 
                            alt={category.name} 
                            className="w-4 h-4 object-contain"
                          />
                        )}
                        {category.name}
                      </div>
                    </SelectItem>
                  )) || 
                  // Fallback to hardcoded categories if dynamic ones aren't loaded
                  CATEGORY_OPTIONS.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Choose the category that best describes your property.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="showLogo"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value || false}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  Show Book In Capital Logo
                </FormLabel>
                <FormDescription>
                  Display the Book In Capital logo in the property profile icon.
                </FormDescription>
              </div>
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
          name="propertyType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || "apartment"}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a property type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="cabin">Cabin</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Select the type of property you're listing
              </FormDescription>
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
                Each property requires at least {MIN_IMAGES} images (maximum {MAX_IMAGES}).
              </FormDescription>

              <SimpleUpload 
                onImagesUploaded={(newImages) => {
                  // Make sure we don't exceed the maximum
                  const totalImages = [...uploadedImages, ...newImages].slice(0, MAX_IMAGES);
                  setUploadedImages(totalImages);
                  form.setValue('images', totalImages);
                }} 
                maxImages={MAX_IMAGES - uploadedImages.length}
              />

              {/* Image preview */}
              {uploadedImages.length > 0 && (
                <ScrollArea className="h-44 w-full rounded-md border mt-4">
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
                <div className="flex items-center justify-center h-16 rounded-md border border-dashed text-muted-foreground mt-4">
                  <ImageIcon className="h-5 w-5 mr-2" />
                  <span>No images uploaded yet</span>
                </div>
              )}

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="videos"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Videos (Optional)</FormLabel>
              <FormDescription>
                You can upload up to 3 videos of your property to showcase features.
              </FormDescription>

              <div className="flex items-center gap-3 mb-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadedVideos.length >= 3 || isProcessingVideos}
                  onClick={() => videoInputRef.current?.click()}
                  className="w-full"
                >
                  {isProcessingVideos ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing videos...
                    </>
                  ) : (
                    <>
                      Upload Videos
                      {uploadedVideos.length > 0 && ` (${uploadedVideos.length}/3)`}
                    </>
                  )}
                </Button>
                <input
                  type="file"
                  ref={videoInputRef}
                  onChange={handleVideoChange}
                  accept="video/*"
                  className="hidden"
                  multiple={uploadedVideos.length < 2}
                />
              </div>

              {/* Video preview */}
              {uploadedVideos.length > 0 && (
                <ScrollArea className="h-44 w-full rounded-md border">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                    {uploadedVideos.map((videoUrl, index) => (
                      <div key={index} className="relative group">
                        <div className="w-full rounded-md overflow-hidden bg-black aspect-video">
                          <video 
                            src={videoUrl} 
                            controls 
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeVideo(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              {uploadedVideos.length === 0 && (
                <div className="flex items-center justify-center h-16 rounded-md border border-dashed text-muted-foreground">
                  <span>No videos uploaded yet</span>
                </div>
              )}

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