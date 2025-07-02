import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Loader2, Save, InfoIcon, Mail, DollarSign, BellRing, Globe, Shield, Building, Briefcase } from 'lucide-react';
import CategoryManager from './CategoryManager';

// Define the settings schema
const settingsSchema = z.object({
  // Site settings
  siteName: z.string().min(2, {
    message: "Site name must be at least 2 characters.",
  }),
  siteDescription: z.string().min(10, {
    message: "Site description must be at least 10 characters.",
  }),
  
  // Business settings
  businessAddress: z.string().min(5, {
    message: "Address must be at least 5 characters.",
  }),
  phoneNumber: z.string().min(10, {
    message: "Enter a valid phone number.",
  }),
  businessHours: z.string().min(5, {
    message: "Business hours must be at least 5 characters.",
  }),
  
  // Email settings
  adminEmail: z.string().email({
    message: "Please enter a valid email address.",
  }),
  supportEmail: z.string().email({
    message: "Please enter a valid email address.",
  }),
  notificationEmail: z.string().email({
    message: "Please enter a valid email address.",
  }),
  
  // Booking settings
  maxGuestsDefault: z.coerce.number().min(1, {
    message: "Minimum number of guests must be at least 1.",
  }).max(20, {
    message: "Maximum number of guests must be at most 20.",
  }),
  minNightsDefault: z.coerce.number().min(1, {
    message: "Minimum nights must be at least 1.",
  }),
  maxNightsDefault: z.coerce.number().min(1, {
    message: "Maximum nights must be at least 1.",
  }),
  advanceBookingDays: z.coerce.number().min(0, {
    message: "Advance booking days must be at least 0.",
  }),
  
  // Financial settings
  currency: z.string().min(1, {
    message: "Currency is required.",
  }),
  taxRate: z.coerce.number().min(0, {
    message: "Tax rate must be at least 0%.",
  }).max(100, {
    message: "Tax rate cannot exceed 100%.",
  }),
  
  // Integration settings
  enableExchangeRates: z.boolean().default(true),
  enableEmailNotifications: z.boolean().default(true),
  enableGuestRegistration: z.boolean().default(false),
  enableReviews: z.boolean().default(true),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

interface AdminSettingsPanelProps {
  directAdmin?: boolean;
}

export default function AdminSettingsPanel({ directAdmin = false }: AdminSettingsPanelProps) {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(true);
  
  // Mock data for settings (in a real app, this would be fetched from the server)
  const initialSettings = {
    // Site settings
    siteName: "Book In Capital",
    siteDescription: "Your premier destination for the finest accommodations in the capital city.",
    
    // Business settings
    businessAddress: "Apartment 914, Elysium Tower, Opposite Centaurus, Jinnah Avenue, G-8, Islamabad, Pakistan",
    phoneNumber: "+92 316 150 6065",
    businessHours: "24/7 - Available around the clock",
    
    // Email settings
    adminEmail: "admin@bookincapital.com",
    supportEmail: "support@bookincapital.com",
    notificationEmail: "notifications@bookincapital.com",
    
    // Booking settings
    maxGuestsDefault: 4,
    minNightsDefault: 1,
    maxNightsDefault: 30,
    advanceBookingDays: 365,
    
    // Financial settings
    currency: "USD",
    taxRate: 17,
    
    // Integration settings
    enableExchangeRates: true,
    enableEmailNotifications: true,
    enableGuestRegistration: false,
    enableReviews: true,
  };
  
  const [settings, setSettings] = useState<SettingsFormValues>(initialSettings);
  
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initialSettings,
  });
  
  useEffect(() => {
    // Simulate loading settings from the server
    const timer = setTimeout(() => {
      form.reset(settings);
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [form, settings]);
  
  const { mutate: saveSettings, isPending } = useMutation({
    mutationFn: async (data: SettingsFormValues) => {
      // Simulate API call to save settings
      console.log("Saving settings:", data);
      
      // In a real app, you would send this data to your API:
      // if (directAdmin) {
      //   return await fetch('/api/settings?directAdmin=true', {
      //     method: 'PUT',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify(data)
      //   });
      // } else {
      //   return await fetch('/api/settings', {
      //     method: 'PUT',
      //     headers: { 'Content-Type': 'application/json' },
      //     credentials: 'include',
      //     body: JSON.stringify(data)
      //   });
      // }
      
      // Simulate server delay
      return new Promise((resolve) => setTimeout(resolve, 1000));
    },
    onSuccess: () => {
      toast({
        title: "Settings saved",
        description: "Your changes have been saved successfully.",
      });
      
      // Update the settings state with the form data
      setSettings(form.getValues());
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
      console.error("Error saving settings:", error);
    }
  });
  
  function onSubmit(data: SettingsFormValues) {
    saveSettings(data);
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Settings</h2>
        <p className="text-gray-500 dark:text-gray-400">Manage your application settings and preferences.</p>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading settings...</span>
        </div>
      ) : (
        <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-6 mb-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="business">Business</TabsTrigger>
            <TabsTrigger value="booking">Booking</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
          </TabsList>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <TabsContent value="general">
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>Configure your site's general information.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="siteName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Site Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            The name of your website as it appears to visitors.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="siteDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Site Description</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            A brief description of your website for SEO and branding.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Email Settings</CardTitle>
                    <CardDescription>Configure email addresses used throughout the system.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="adminEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admin Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                          <FormDescription>
                            The main admin email for receiving important notifications.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="supportEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Support Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                          <FormDescription>
                            Email address customers will use to contact support.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="notificationEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notification Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                          <FormDescription>
                            Email address for sending notifications to customers.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="business">
                <Card>
                  <CardHeader>
                    <CardTitle>Business Information</CardTitle>
                    <CardDescription>Configure your business details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="businessAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Address</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            Physical address of your business for legal and contact purposes.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            Main contact phone number for your business.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="businessHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Hours</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            Your business operating hours (e.g., "Mon-Fri: 9am-5pm").
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="booking">
                <Card>
                  <CardHeader>
                    <CardTitle>Booking Settings</CardTitle>
                    <CardDescription>Configure default booking parameters.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="maxGuestsDefault"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Max Guests</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="1" max="20" />
                          </FormControl>
                          <FormDescription>
                            Default maximum number of guests allowed per booking.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="minNightsDefault"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Minimum Nights</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="1" />
                          </FormControl>
                          <FormDescription>
                            Default minimum nights required for a booking.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="maxNightsDefault"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Maximum Nights</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="1" />
                          </FormControl>
                          <FormDescription>
                            Default maximum nights allowed for a booking.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="advanceBookingDays"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Advance Booking Days</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="0" />
                          </FormControl>
                          <FormDescription>
                            How many days in advance guests can book (e.g., 365 for one year).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="financial">
                <Card>
                  <CardHeader>
                    <CardTitle>Financial Settings</CardTitle>
                    <CardDescription>Configure currency and tax settings.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Currency</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormDescription>
                            The default currency used throughout the application (e.g., USD, PKR).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="taxRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax Rate (%)</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="0" max="100" step="0.01" />
                          </FormControl>
                          <FormDescription>
                            Default tax rate applied to bookings (e.g., 17 for 17% GST).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="categories">
                <CategoryManager directAdmin={directAdmin} />
              </TabsContent>
              
              <TabsContent value="integrations">
                <Card>
                  <CardHeader>
                    <CardTitle>Integration Settings</CardTitle>
                    <CardDescription>Configure various system integrations and features.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="enableExchangeRates"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between p-3 border rounded-lg">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Currency Exchange Rates</FormLabel>
                              <FormDescription>
                                Enable automatic currency conversion with live exchange rates.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="enableEmailNotifications"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between p-3 border rounded-lg">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Email Notifications</FormLabel>
                              <FormDescription>
                                Send automatic email notifications for bookings and other activities.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="enableGuestRegistration"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between p-3 border rounded-lg">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Guest Registration</FormLabel>
                              <FormDescription>
                                Allow guests to register accounts (if disabled, guests can book without registering).
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="enableReviews"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between p-3 border rounded-lg">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Property Reviews</FormLabel>
                              <FormDescription>
                                Allow guests to leave reviews for properties they've booked.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                      <div className="flex items-center">
                        <InfoIcon className="h-5 w-5 text-blue-500 mr-2" />
                        <h3 className="text-sm font-medium">API Integration Status</h3>
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Exchange Rate API</span>
                          <Badge variant={form.watch('enableExchangeRates') ? "outline" : "secondary"}>
                            {form.watch('enableExchangeRates') ? "Connected" : "Disabled"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Email Service</span>
                          <Badge variant={form.watch('enableEmailNotifications') ? "outline" : "secondary"}>
                            {form.watch('enableEmailNotifications') ? "Connected" : "Disabled"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={isPending}
                  className="min-w-[120px]"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Settings
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </Tabs>
      )}
    </div>
  );
}