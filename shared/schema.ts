import { pgTable, text, serial, integer, boolean, timestamp, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  name: true,
  isAdmin: true,
});

// Properties/listings table
export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  price: integer("price").notNull(),
  images: text("images").array().notNull(),
  videos: text("videos").array(),  // New field for video URLs
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  maxGuests: integer("max_guests").notNull(),
  amenities: text("amenities").array(),
  categories: text("categories").array(),
  latitude: text("latitude"),
  longitude: text("longitude"),
  rating: integer("rating"),
  reviewCount: integer("review_count").default(0),
  showLogo: boolean("show_logo").default(false),  // Field to control showing logo in profile
  guestFavorite: boolean("guest_favorite").default(false),  // Field to mark listing as guest favorite
  propertyType: text("property_type").default("apartment"),  // Type of property: apartment, house, cabin, villa
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPropertySchema = createInsertSchema(properties).pick({
  title: true,
  description: true,
  location: true,
  price: true,
  images: true,
  videos: true,  // Include videos in the insert schema
  bedrooms: true,
  bathrooms: true,
  maxGuests: true,
  amenities: true,
  categories: true,
  latitude: true,
  longitude: true,
  showLogo: true,  // Add the logo field
  guestFavorite: true,  // Add the guest favorite field
  propertyType: true,   // Add the property type field
});

// Bookings table
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  propertyId: integer("property_id").notNull(),
  checkIn: date("check_in").notNull(),
  checkOut: date("check_out").notNull(),
  guests: integer("guests").notNull(),
  totalPrice: integer("total_price").notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, cancelled
  contactInfo: jsonb("contact_info"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookings).pick({
  userId: true,
  propertyId: true,
  checkIn: true,
  checkOut: true,
  guests: true,
  totalPrice: true,
  contactInfo: true,
});

// Categories table for property categories/types
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  icon: text("icon").notNull(),
  active: boolean("active").default(true),
});

export const insertCategorySchema = createInsertSchema(categories).pick({
  name: true,
  icon: true,
  active: true,
});

// Reviews table for property reviews
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  propertyId: integer("property_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  userImage: text("user_image"),
  userName: text("user_name").notNull(),
  date: timestamp("date").defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  userId: true,
  propertyId: true,
  rating: true,
  comment: true,
  userImage: true,
  userName: true,
});

// Type definitions
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
