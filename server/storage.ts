import { 
  users, type User, type InsertUser, 
  properties, type Property, type InsertProperty,
  bookings, type Booking, type InsertBooking,
  categories, type Category, type InsertCategory
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Property operations
  getAllProperties(): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: number, property: InsertProperty): Promise<Property | undefined>;
  deleteProperty(id: number): Promise<boolean>;
  
  // Booking operations
  getAllBookings(): Promise<Booking[]>;
  getBooking(id: number): Promise<Booking | undefined>;
  getUserBookings(userId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: string): Promise<Booking | undefined>;
  
  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private properties: Map<number, Property>;
  private bookings: Map<number, Booking>;
  private categories: Map<number, Category>;
  
  currentUserId: number;
  currentPropertyId: number;
  currentBookingId: number;
  currentCategoryId: number;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.bookings = new Map();
    this.categories = new Map();
    
    this.currentUserId = 1;
    this.currentPropertyId = 1;
    this.currentBookingId = 1;
    this.currentCategoryId = 1;
    
    // Initialize with sample data for development
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create admin user
    this.createUser({
      username: "admin",
      password: "$2a$10$Ht5d1NtI5VDYTCcVeF38nubLPOkdMHMPCn8g1pVEjW5WZTTFJoHLW", // "password"
      email: "admin@bookcapital.com",
      name: "Admin User",
      isAdmin: true
    });
    
    // Create sample categories
    const categoryData = [
      { name: "OMG!", icon: "https://a0.muscache.com/pictures/c5a4f6fc-c92c-4ae8-87dd-57f1ff1b89a6.jpg", active: true },
      { name: "Amazing views", icon: "https://a0.muscache.com/pictures/3b1eb541-46d9-4bef-abc4-c37d77e3c21b.jpg", active: true },
      { name: "Tiny homes", icon: "https://a0.muscache.com/pictures/c0a24c04-ce1f-490c-833f-987613930eca.jpg", active: true },
      { name: "Cabins", icon: "https://a0.muscache.com/pictures/732edad8-3ae0-49a8-a451-29a8010dcc0c.jpg", active: true },
      { name: "Lakefront", icon: "https://a0.muscache.com/pictures/677a041d-7264-4c45-bb72-52bff21eb6e8.jpg", active: true },
      { name: "Beach", icon: "https://a0.muscache.com/pictures/10ce1091-c854-40f3-a2fb-defc2995bcaf.jpg", active: true }
    ];
    
    categoryData.forEach(cat => this.createCategory(cat));
    
    // Create sample properties
    const propertyData = [
      {
        title: "Modern Villa in Los Angeles",
        description: "Nestled in the hills of Los Angeles, this modern villa offers breathtaking views of the city and ocean. Featuring floor-to-ceiling windows, a spacious open floor plan, and designer furnishings, this luxury retreat is perfect for those seeking comfort and style.",
        location: "Los Angeles, California",
        price: 350,
        images: [
          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 4,
        bathrooms: 3,
        maxGuests: 8,
        amenities: ["Wifi", "Kitchen", "TV", "Pool", "Free parking", "Air conditioning"],
        categories: ["Amazing views", "Luxury"]
      },
      {
        title: "Luxury Mountain Retreat",
        description: "Experience the ultimate mountain getaway in this stunning luxury cabin. Surrounded by pristine nature, this retreat offers panoramic mountain views, a hot tub, and cozy fireplace for those chilly evenings.",
        location: "Aspen, Colorado",
        price: 425,
        images: [
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1509600110300-21b9d5fedeb7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1505691938895-1758d7feb511?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 3,
        bathrooms: 2,
        maxGuests: 6,
        amenities: ["Wifi", "Kitchen", "TV", "Hot tub", "Fireplace", "Mountain view"],
        categories: ["Cabins", "Amazing views"]
      },
      {
        title: "Beachfront Cottage",
        description: "Wake up to the sound of waves in this charming beachfront cottage. Step directly onto the sand from your private deck and enjoy breathtaking ocean sunsets from the comfort of your living room.",
        location: "Malibu, California",
        price: 275,
        images: [
          "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1499916078039-922301b0eb9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 2,
        bathrooms: 1,
        maxGuests: 4,
        amenities: ["Wifi", "Kitchen", "Beach access", "Ocean view", "Air conditioning"],
        categories: ["Beach", "Amazing views"]
      },
      {
        title: "Cozy Mountain Cabin",
        description: "Escape to this rustic yet modern cabin nestled in the woods. Perfect for a romantic getaway or small family vacation with hiking trails just steps away from your door.",
        location: "Big Bear, California",
        price: 195,
        images: [
          "https://images.unsplash.com/photo-1510798831971-661eb04b3739?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1592229505726-ca121723b8ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 1,
        bathrooms: 1,
        maxGuests: 2,
        amenities: ["Wifi", "Kitchen", "Fireplace", "BBQ grill", "Forest view"],
        categories: ["Cabins", "Tiny homes"]
      }
    ];
    
    propertyData.forEach(prop => this.createProperty(prop));
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    return user;
  }

  // Property operations
  async getAllProperties(): Promise<Property[]> {
    return Array.from(this.properties.values());
  }

  async getProperty(id: number): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const id = this.currentPropertyId++;
    const createdAt = new Date();
    const property: Property = { 
      ...insertProperty, 
      id, 
      createdAt,
      rating: 0, 
      reviewCount: 0 
    };
    this.properties.set(id, property);
    return property;
  }

  async updateProperty(id: number, insertProperty: InsertProperty): Promise<Property | undefined> {
    const existingProperty = this.properties.get(id);
    if (!existingProperty) return undefined;

    const updatedProperty: Property = {
      ...existingProperty,
      ...insertProperty,
    };
    this.properties.set(id, updatedProperty);
    return updatedProperty;
  }

  async deleteProperty(id: number): Promise<boolean> {
    // First, check if property exists
    const property = this.properties.get(id);
    if (!property) return false;
    
    // Then check if there are any bookings for this property
    const hasBookings = Array.from(this.bookings.values()).some(
      booking => booking.propertyId === id
    );
    
    // If there are bookings, we shouldn't delete the property
    if (hasBookings) {
      throw new Error("Cannot delete property with existing bookings");
    }
    
    return this.properties.delete(id);
  }

  // Booking operations
  async getAllBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values());
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getUserBookings(userId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      booking => booking.userId === userId
    );
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = this.currentBookingId++;
    const createdAt = new Date();
    const booking: Booking = { 
      ...insertBooking, 
      id, 
      createdAt,
      status: "pending" 
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking: Booking = {
      ...booking,
      status
    };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.currentCategoryId++;
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }
}

export const storage = new MemStorage();
