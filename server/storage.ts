import { 
  users, type User, type InsertUser, 
  properties, type Property, type InsertProperty,
  bookings, type Booking, type InsertBooking,
  categories, type Category, type InsertCategory,
  reviews, type Review, type InsertReview
} from "@shared/schema";
import bcrypt from "bcryptjs";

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
  
  // Review operations
  getPropertyReviews(propertyId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private properties: Map<number, Property>;
  private bookings: Map<number, Booking>;
  private categories: Map<number, Category>;
  private reviews: Map<number, Review>;
  
  currentUserId: number;
  currentPropertyId: number;
  currentBookingId: number;
  currentCategoryId: number;
  currentReviewId: number;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.bookings = new Map();
    this.categories = new Map();
    this.reviews = new Map();
    
    this.currentUserId = 1;
    this.currentPropertyId = 1;
    this.currentBookingId = 1;
    this.currentCategoryId = 1;
    this.currentReviewId = 1;
    
    // Use a synchronous approach with pre-hashed password for admin
    this.initializeSampleDataSync();
  }
  
  private initializeSampleDataSync() {
    // Create admin user (with pre-hashed password)
    const adminId = this.currentUserId++;
    
    // "password" hashed with bcrypt (10 rounds)
    const hashedPassword = "$2a$10$7sHZOYW.AwSrbbS7HgQFZ.uHxJT1FIc6tVBrYZW0vkBcYxfZ5bxiy";
    
    const adminUser: User = {
      id: adminId,
      username: "admin",
      password: hashedPassword,
      email: "admin@bookcapital.com",
      name: "Admin User",
      isAdmin: true,
      createdAt: new Date()
    };
    this.users.set(adminId, adminUser);
    
    // Create some regular users for reviews
    const user2Id = this.currentUserId++;
    const user2 = {
      id: user2Id,
      username: "sarah_j",
      password: hashedPassword,
      email: "sarah@example.com",
      name: "Sarah Johnson",
      isAdmin: false,
      createdAt: new Date()
    };
    this.users.set(user2Id, user2);
    
    const user3Id = this.currentUserId++;
    const user3 = {
      id: user3Id,
      username: "michael_t",
      password: hashedPassword,
      email: "michael@example.com",
      name: "Michael Thompson",
      isAdmin: false,
      createdAt: new Date()
    };
    this.users.set(user3Id, user3);
    
    const user4Id = this.currentUserId++;
    const user4 = {
      id: user4Id,
      username: "emily_w",
      password: hashedPassword,
      email: "emily@example.com",
      name: "Emily Wilson",
      isAdmin: false,
      createdAt: new Date()
    };
    this.users.set(user4Id, user4);
    
    // Create sample categories
    const categoryData = [
      { name: "OMG!", icon: "https://a0.muscache.com/pictures/c5a4f6fc-c92c-4ae8-87dd-57f1ff1b89a6.jpg", active: true },
      { name: "Amazing views", icon: "https://a0.muscache.com/pictures/3b1eb541-46d9-4bef-abc4-c37d77e3c21b.jpg", active: true },
      { name: "Tiny homes", icon: "https://a0.muscache.com/pictures/c0a24c04-ce1f-490c-833f-987613930eca.jpg", active: true },
      { name: "Cabins", icon: "https://a0.muscache.com/pictures/732edad8-3ae0-49a8-a451-29a8010dcc0c.jpg", active: true },
      { name: "Lakefront", icon: "https://a0.muscache.com/pictures/677a041d-7264-4c45-bb72-52bff21eb6e8.jpg", active: true },
      { name: "Beach", icon: "https://a0.muscache.com/pictures/10ce1091-c854-40f3-a2fb-defc2995bcaf.jpg", active: true },
      { name: "Islands", icon: "https://a0.muscache.com/pictures/8e507f16-4943-4be9-b707-59bd38d56309.jpg", active: true },
      { name: "Design", icon: "https://a0.muscache.com/pictures/50861fca-582c-4bcc-89d3-857fb7ca6528.jpg", active: true },
      { name: "Arctic", icon: "https://a0.muscache.com/pictures/8b44f770-7156-4c7b-b4d3-d92549c8652f.jpg", active: true },
      { name: "Countryside", icon: "https://a0.muscache.com/pictures/6ad4bd95-f086-437d-97e3-14d12155ddfe.jpg", active: true },
      { name: "Boats", icon: "https://a0.muscache.com/pictures/687a8682-68b3-4f21-8d71-3c3aef6c1110.jpg", active: true },
      { name: "Castles", icon: "https://a0.muscache.com/pictures/1b6a8b70-a3b6-48b5-88e1-2243d9172c06.jpg", active: true },
      { name: "Luxe", icon: "https://a0.muscache.com/pictures/c8e2ed05-c666-47b6-99fc-4cb6edcde6b4.jpg", active: true },
      { name: "Treehouses", icon: "https://a0.muscache.com/pictures/4d4a4eba-c7e4-43eb-9ce2-95e1d200d10e.jpg", active: true },
      { name: "Mansions", icon: "https://a0.muscache.com/pictures/78ba8486-6ba6-4a43-a56d-f556189193da.jpg", active: true },
      { name: "Historical homes", icon: "https://a0.muscache.com/pictures/33dd714a-7b4a-4654-aaf0-f58ea887a688.jpg", active: true }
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
        maxGuests: 10,
        amenities: ["Wifi", "Kitchen", "TV", "Pool", "Free parking", "Air conditioning"],
        categories: ["Amazing views", "Luxe"],
        latitude: "34.0522",
        longitude: "-118.2437"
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
        categories: ["Cabins", "Amazing views"],
        latitude: "39.1911",
        longitude: "-106.8175"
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
        categories: ["Beach", "Amazing views"],
        latitude: "34.0259",
        longitude: "-118.7798"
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
      },
      {
        title: "Italian Countryside Villa",
        description: "Experience the charm of Tuscany in this beautifully restored historic villa, featuring original stonework, panoramic vineyard views, and a private pool. Perfect for large family gatherings.",
        location: "Tuscany, Italy",
        price: 520,
        images: [
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1533106418989-88406c7cc8ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1542928658-22251e208ac1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 6,
        bathrooms: 4,
        maxGuests: 12,
        amenities: ["Wifi", "Kitchen", "Pool", "Garden", "Vineyard", "Fireplace"],
        categories: ["Countryside", "Mansions"]
      },
      {
        title: "Treehouse Retreat",
        description: "Live among the trees in this architectural marvel. This unique treehouse offers a perfect blend of rustic charm and modern amenities, with stunning forest views from every window.",
        location: "Portland, Oregon",
        price: 245,
        images: [
          "https://images.unsplash.com/photo-1488462237308-ecaa28b729d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1542718610-a1d656d1884c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 1,
        bathrooms: 1,
        maxGuests: 3,
        amenities: ["Wifi", "Kitchen", "Forest view", "Unique architecture", "Outdoor shower"],
        categories: ["Treehouses", "OMG!"]
      },
      {
        title: "Historic Castle",
        description: "Step back in time with a stay in this authentic 16th-century castle. Featuring period furniture, stone spiral staircases, and panoramic views of the countryside from the turret.",
        location: "Edinburgh, Scotland",
        price: 680,
        images: [
          "https://images.unsplash.com/photo-1573548842355-73bb50e12519?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1583777241030-dafe21a7abc1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 5,
        bathrooms: 3,
        maxGuests: 10,
        amenities: ["Wifi", "Kitchen", "Fireplace", "Garden", "Historic features"],
        categories: ["Castles", "Historical homes"]
      },
      {
        title: "Luxury Yacht",
        description: "Experience life on the water in this sleek, modern yacht. Anchor in secluded bays, enjoy sunset dinners on deck, and fall asleep to the gentle rocking of the waves.",
        location: "Miami, Florida",
        price: 550,
        images: [
          "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1589974723614-7e7b9b9d9b95?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1581672940804-9e646a7a3250?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 3,
        bathrooms: 2,
        maxGuests: 6,
        amenities: ["Wifi", "Kitchen", "Deck", "Water activities", "Captain optional"],
        categories: ["Boats", "Luxe"]
      },
      {
        title: "Arctic Glass Igloo",
        description: "Watch the northern lights from the comfort of your bed in this glass-domed igloo. Includes heated floors, private bathroom, and unobstructed views of the Arctic sky.",
        location: "Rovaniemi, Finland",
        price: 310,
        images: [
          "https://images.unsplash.com/photo-1551574439-3c156431b9ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1549221440-69e3b5e1a5ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1518466088889-bbe751d6e8e6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 1,
        bathrooms: 1,
        maxGuests: 2,
        amenities: ["Heated floors", "Glass ceiling", "Northern lights viewing", "Restaurant nearby"],
        categories: ["Arctic", "OMG!"]
      },
      {
        title: "Desert Adobe Retreat",
        description: "Find peace in this architect-designed adobe house set in the beautiful Sonoran Desert. Features a private pool, outdoor fireplace, and stunning sunrise and sunset views.",
        location: "Sedona, Arizona",
        price: 290,
        images: [
          "https://images.unsplash.com/photo-1582971312822-757cc2a71d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1519408135899-9c2fc0f9505b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80",
          "https://images.unsplash.com/photo-1571401835393-8c5f35328320?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80"
        ],
        bedrooms: 2,
        bathrooms: 2,
        maxGuests: 4,
        amenities: ["Wifi", "Kitchen", "Pool", "Desert views", "Outdoor fireplace"],
        categories: ["Design", "Amazing views"]
      }
    ];
    
    propertyData.forEach(prop => this.createProperty(prop));
    
    // Create sample reviews
    const sampleReviews = [
      {
        userId: 1,
        propertyId: 1,
        rating: 5,
        comment: "Absolutely amazing stay! The views were spectacular and the amenities were top-notch. Would definitely recommend for a luxury getaway.",
        userName: "Sarah J.",
        userImage: "https://randomuser.me/api/portraits/women/1.jpg"
      },
      {
        userId: 1,
        propertyId: 1,
        rating: 4,
        comment: "Beautiful property with incredible views of Los Angeles. Great location and the host was very responsive. Kitchen was well equipped. Only small issue was the pool heating wasn't working properly.",
        userName: "Michael R.",
        userImage: "https://randomuser.me/api/portraits/men/2.jpg"
      },
      {
        userId: 1,
        propertyId: 1,
        rating: 5,
        comment: "Stunning home with amazing attention to detail. The sunset views were incredible from the patio. Beds were super comfortable and everything was immaculate.",
        userName: "Emily T.",
        userImage: "https://randomuser.me/api/portraits/women/3.jpg"
      },
      {
        userId: 1,
        propertyId: 2,
        rating: 5,
        comment: "Perfect mountain getaway. The fireplace and hot tub were highlights after a day of skiing. Kitchen had everything we needed to cook meals.",
        userName: "David P.",
        userImage: "https://randomuser.me/api/portraits/men/4.jpg"
      },
      {
        userId: 1,
        propertyId: 2,
        rating: 4,
        comment: "Beautiful cabin with amazing views. Very cozy and well maintained. The only downside was the spotty WiFi, but it was actually nice to disconnect.",
        userName: "Jennifer L.",
        userImage: "https://randomuser.me/api/portraits/women/5.jpg"
      },
      {
        userId: 1,
        propertyId: 3,
        rating: 5,
        comment: "Waking up to the sound of waves was magical. This cottage is the perfect beach getaway - clean, comfortable and literally steps from the ocean.",
        userName: "Robert S.",
        userImage: "https://randomuser.me/api/portraits/men/6.jpg"
      },
      {
        userId: 1,
        propertyId: 4,
        rating: 5,
        comment: "Such a charming cabin! We loved the cozy fireplace and proximity to hiking trails. Everything was clean and well-maintained.",
        userName: "Jessica M.",
        userImage: "https://randomuser.me/api/portraits/women/7.jpg"
      }
    ];
    
    // Add sample reviews
    for (const reviewData of sampleReviews) {
      this.createReview(reviewData);
    }
    
    // Create sample bookings for dates
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    
    // Format dates as strings in YYYY-MM-DD format
    const formatDate = (y: number, m: number, d: number) => {
      return `${y}-${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
    };
    
    // Calculate future dates
    const nextWeekDate = formatDate(year, month, day + 7);
    const twoWeeksDate = formatDate(year, month, day + 14);
    const threeWeeksDate = formatDate(year, month, day + 21);
    const oneMonthDate = formatDate(year, month, day + 30);
    const oneMonthFiveDaysDate = formatDate(year, month, day + 35);
    
    const sampleBookings = [
      {
        userId: 2, // Sarah
        propertyId: 1,
        checkIn: oneMonthDate,
        checkOut: oneMonthFiveDaysDate,
        guests: 4,
        totalPrice: 1750, // 5 nights at $350
        status: "confirmed",
        contactInfo: {
          name: "Sarah Johnson",
          email: "sarah@example.com",
          phone: "+1234567890",
          country: "United States"
        }
      },
      {
        userId: 3, // Michael
        propertyId: 2,
        checkIn: twoWeeksDate,
        checkOut: threeWeeksDate,
        guests: 2,
        totalPrice: 1925, // 7 nights at $275
        status: "pending",
        contactInfo: {
          name: "Michael Thompson",
          email: "michael@example.com",
          phone: "+1987654321",
          country: "Canada"
        }
      },
      {
        userId: 4, // Emily
        propertyId: 3,
        checkIn: nextWeekDate,
        checkOut: twoWeeksDate,
        guests: 6,
        totalPrice: 1575, // 7 nights at $225
        status: "confirmed",
        contactInfo: {
          name: "Emily Wilson",
          email: "emily@example.com",
          phone: "+1122334455",
          country: "United Kingdom"
        }
      },
      {
        userId: 2, // Sarah
        propertyId: 5,
        checkIn: nextWeekDate,
        checkOut: twoWeeksDate,
        guests: 4,
        totalPrice: 3640, // 7 nights at $520
        status: "cancelled",
        contactInfo: {
          name: "Sarah Johnson",
          email: "sarah@example.com",
          phone: "+1234567890",
          country: "United States"
        }
      }
    ];
    
    // Add sample bookings
    sampleBookings.forEach(bookingData => {
      const id = this.currentBookingId++;
      const createdAt = new Date();
      
      // Booking data is already prepared with string dates
      const booking: Booking = {
        userId: bookingData.userId,
        propertyId: bookingData.propertyId,
        checkIn: String(bookingData.checkIn),
        checkOut: String(bookingData.checkOut),
        guests: bookingData.guests,
        totalPrice: bookingData.totalPrice,
        status: bookingData.status,
        contactInfo: bookingData.contactInfo,
        id,
        createdAt
      };
      
      this.bookings.set(booking.id, booking);
      console.log(`Sample booking created: Property #${booking.propertyId}, ${booking.status}`);
    });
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
    
    // Ensure checkIn and checkOut are strings
    const checkIn = typeof insertBooking.checkIn === 'string' 
      ? insertBooking.checkIn 
      : String(insertBooking.checkIn);
      
    const checkOut = typeof insertBooking.checkOut === 'string' 
      ? insertBooking.checkOut
      : String(insertBooking.checkOut);
    
    // Make sure contactInfo is defined (required by the schema)
    const contactInfo = insertBooking.contactInfo || {
      name: "Guest",
      email: "guest@example.com",
      phone: "123-456-7890",
      country: "Unknown"
    };
    
    const booking: Booking = {
      userId: insertBooking.userId,
      propertyId: insertBooking.propertyId,
      guests: insertBooking.guests,
      totalPrice: insertBooking.totalPrice,
      contactInfo,
      id,
      createdAt,
      status: "pending",
      checkIn,
      checkOut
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

  // Review operations
  async getPropertyReviews(propertyId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      review => review.propertyId === propertyId
    );
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const date = new Date();
    const review: Review = { ...insertReview, id, date };
    this.reviews.set(id, review);
    
    // Update property rating and review count
    const property = this.properties.get(insertReview.propertyId);
    if (property) {
      const propertyReviews = await this.getPropertyReviews(insertReview.propertyId);
      const reviewCount = propertyReviews.length;
      const totalRating = propertyReviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = Math.round((totalRating / reviewCount) * 10) / 10;
      
      const updatedProperty: Property = {
        ...property,
        rating: averageRating,
        reviewCount
      };
      this.properties.set(property.id, updatedProperty);
    }
    
    return review;
  }
}

export const storage = new MemStorage();