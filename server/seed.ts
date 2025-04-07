import { db } from "./db";
import { users, properties, categories, bookings } from "@shared/schema";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  console.log("Seeding database...");
  
  // Check if database already has data
  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 0) {
    console.log("Database already seeded. Skipping...");
    return;
  }
  
  // Create admin user
  const adminPassword = bcrypt.hashSync("admin", 10);
  const [adminUser] = await db.insert(users).values({
    username: "admin",
    email: "admin@example.com",
    password: adminPassword,
    isAdmin: true,
    createdAt: new Date()
  }).returning();
  
  // Create regular user
  const userPassword = bcrypt.hashSync("user", 10);
  const [regularUser] = await db.insert(users).values({
    username: "user",
    email: "user@example.com",
    password: userPassword,
    isAdmin: false,
    createdAt: new Date()
  }).returning();
  
  // Create sample categories
  const categoryData = [
    { name: "OMG!", icon: "https://a0.muscache.com/pictures/c5a4f6fc-c92c-4ae8-87dd-57f1ff1b89a6.jpg" },
    { name: "Amazing views", icon: "https://a0.muscache.com/pictures/3b1eb541-46d9-4bef-abc4-c37d77e3c21b.jpg" },
    { name: "Mansions", icon: "https://a0.muscache.com/pictures/78ba8486-6ba6-4a43-a56d-f556189193da.jpg" },
    { name: "Beachfront", icon: "https://a0.muscache.com/pictures/bcd1adc0-5cee-4d7a-85ec-f6730b0f8d0c.jpg" },
    { name: "Cabins", icon: "https://a0.muscache.com/pictures/732edad8-3ae0-49a8-a451-29a8010dcc0c.jpg" },
    { name: "Tiny homes", icon: "https://a0.muscache.com/pictures/35919456-df89-4024-ad50-5fcb7a472df9.jpg" },
    { name: "Tropical", icon: "https://a0.muscache.com/pictures/ee9e2a40-ffac-4db9-9080-b351efc3cfc4.jpg" },
    { name: "Luxe", icon: "https://a0.muscache.com/pictures/c8e2ed05-c666-47b6-99fc-4cb6edcde6b4.jpg" },
    { name: "Countryside", icon: "https://a0.muscache.com/pictures/6ad4bd95-f086-437d-97e3-14d12155ddfe.jpg" },
    { name: "Boats", icon: "https://a0.muscache.com/pictures/687a8682-68b3-4f21-8d71-3c3aef6c1110.jpg" }
  ];
  
  for (const category of categoryData) {
    await db.insert(categories).values(category);
  }
  
  const allCategories = await db.select().from(categories);
  
  // Create sample properties
  const sampleProperties = [
    {
      title: "Modern Villa in Los Angeles",
      description: "Enjoy this beautiful villa with stunning views of the city.",
      location: "Los Angeles, California, USA",
      categoryId: allCategories.find(c => c.name === "Luxe")?.id || 8,
      price: 350,
      bedrooms: 4,
      bathrooms: 3,
      maxGuests: 8,
      mainImage: "https://a0.muscache.com/im/pictures/miso/Hosting-700054392657136691/original/af3e8e96-6c71-4d65-b194-8ac0180c9577.jpeg", 
      images: [
        "https://a0.muscache.com/im/pictures/miso/Hosting-700054392657136691/original/af3e8e96-6c71-4d65-b194-8ac0180c9577.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-700054392657136691/original/95439292-3387-4f64-a625-e6eeb46e5e5a.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-700054392657136691/original/9f2fcec9-a445-4a30-8cff-43d1c6bcbed0.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-700054392657136691/original/2a81fa52-e8d7-4f0b-aa1b-2ce3c144cc46.jpeg"
      ],
      amenities: ["WiFi", "Pool", "Kitchen", "Free parking", "TV", "Air conditioning"],
      userId: adminUser.id,
      featured: true,
      rating: 5,
      reviewCount: 0
    },
    {
      title: "Beachfront Paradise",
      description: "Wake up to the sound of waves in this beautiful beachfront property.",
      location: "Miami, Florida, USA",
      categoryId: allCategories.find(c => c.name === "Beachfront")?.id || 4,
      price: 275,
      bedrooms: 3,
      bathrooms: 2,
      maxGuests: 6,
      mainImage: "https://a0.muscache.com/im/pictures/monet/Luxury-612666323608724845/original/36af4a32-e8f9-4e94-a1b8-79fe143ca6ab", 
      images: [
        "https://a0.muscache.com/im/pictures/monet/Luxury-612666323608724845/original/36af4a32-e8f9-4e94-a1b8-79fe143ca6ab",
        "https://a0.muscache.com/im/pictures/monet/Luxury-612666323608724845/original/de07a0d7-0b3e-4da4-9b1c-e19178a2e029",
        "https://a0.muscache.com/im/pictures/monet/Luxury-612666323608724845/original/3f7e74e6-db4b-49da-9dda-92af67fee7b4",
        "https://a0.muscache.com/im/pictures/monet/Luxury-612666323608724845/original/29ee45d5-9aaa-423e-baa9-b1b73e953349"
      ],
      amenities: ["WiFi", "Beach access", "Kitchen", "Free parking", "TV", "Air conditioning"],
      userId: adminUser.id,
      featured: true,
      rating: 5,
      reviewCount: 0
    },
    {
      title: "Mountain Cabin Retreat",
      description: "Escape to this cozy cabin surrounded by nature and mountain views.",
      location: "Aspen, Colorado, USA",
      categoryId: allCategories.find(c => c.name === "Cabins")?.id || 5,
      price: 195,
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      mainImage: "https://a0.muscache.com/im/pictures/miso/Hosting-610511843622686196/original/5546b3a7-7d50-4e63-9be1-07bcc3a280ad.jpeg", 
      images: [
        "https://a0.muscache.com/im/pictures/miso/Hosting-610511843622686196/original/5546b3a7-7d50-4e63-9be1-07bcc3a280ad.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-610511843622686196/original/f5ba4da7-c448-4eec-9768-33751c0d67d7.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-610511843622686196/original/8330bce3-3325-4e64-b9f8-84db3fcf45ad.jpeg",
        "https://a0.muscache.com/im/pictures/miso/Hosting-610511843622686196/original/f6c7bc40-7d12-40dc-9815-2efce8a62e26.jpeg"
      ],
      amenities: ["WiFi", "Fireplace", "Kitchen", "Free parking", "Heating", "Hot tub"],
      userId: adminUser.id,
      featured: false,
      rating: 5,
      reviewCount: 0
    }
  ];
  
  for (const property of sampleProperties) {
    const [savedProperty] = await db.insert(properties).values({
      ...property,
      createdAt: new Date()
    }).returning();
    
    // Create a sample booking for each property
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30));
    
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 7) + 1);
    
    const nights = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = property.price * nights;
    
    const contactInfo = {
      name: "Guest User",
      email: "guest@example.com",
      phone: "123-456-7890",
      country: "USA"
    };
    
    await db.insert(bookings).values({
      userId: regularUser.id,
      propertyId: savedProperty.id,
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      guests: Math.floor(Math.random() * property.maxGuests) + 1,
      totalPrice,
      status: "confirmed",
      contactInfo,
      createdAt: new Date()
    });
    
    console.log(`Created property: ${property.title}`);
  }
  
  console.log("Database seeding completed!");
}