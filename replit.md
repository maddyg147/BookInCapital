# Book In Capital - Vacation Rental Platform

## Overview

Book In Capital is a full-stack vacation rental booking platform similar to Airbnb. It allows users to browse properties, make bookings, and provides comprehensive admin functionality for managing listings, bookings, and reviews. The application is built with modern web technologies and follows a clean architecture pattern.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React Context API for global state (Auth, Search, Theme, Currency)
- **Data Fetching**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite for development and bundling

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (configured for Neon serverless)
- **Session Management**: express-session with in-memory store
- **Authentication**: bcryptjs for password hashing
- **Email Service**: SendGrid and Mailgun integration with Ethereal fallback

### Database Schema
The application uses PostgreSQL with the following main entities:
- **Users**: Authentication and user profiles with admin roles
- **Properties**: Rental listings with images, videos, amenities, and location data
- **Bookings**: Reservation system with status tracking
- **Categories**: Property categorization system
- **Reviews**: User reviews and ratings for properties

## Key Components

### Authentication System
- Session-based authentication with admin role support
- Direct admin access bypass for development/debugging
- Protected routes for admin-only functionality
- Modal-based login/registration system

### Property Management
- Full CRUD operations for property listings
- Image and video upload capabilities
- Category-based filtering system
- Location-based search with map integration
- Guest capacity and amenity filtering

### Booking System
- Date-based availability checking
- Multi-currency support (USD/PKR)
- Email notifications for bookings
- Status tracking (pending, confirmed, cancelled)
- Admin booking management interface

### Admin Dashboard
- Comprehensive admin panel for managing all aspects
- Property listing management
- Booking oversight and status updates
- Review moderation capabilities
- Settings and configuration management

## Data Flow

1. **User Registration/Login**: Users authenticate through modal forms, creating sessions
2. **Property Browsing**: Properties are fetched with filtering by category, location, dates, and capacity
3. **Booking Process**: Users select dates, make reservations, triggering email notifications
4. **Admin Management**: Admins can manage all properties, bookings, and reviews through dedicated interfaces
5. **Real-time Updates**: TanStack Query handles cache invalidation and real-time data synchronization

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI components library
- **bcryptjs**: Password hashing and security
- **drizzle-orm**: Type-safe database ORM

### Email Services
- **@sendgrid/mail**: Production email service
- **nodemailer**: Email sending with Ethereal fallback for development

### UI/UX Libraries
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **cmdk**: Command palette functionality

## Deployment Strategy

The application is configured for Replit deployment with:
- **Development**: `npm run dev` using tsx for TypeScript execution
- **Production Build**: Vite builds client, esbuild bundles server
- **Database**: PostgreSQL module enabled in Replit configuration
- **Environment**: Requires DATABASE_URL for database connection
- **Port Configuration**: Runs on port 5000 with external port 80 mapping

## Changelog

- June 24, 2025. Initial setup
- June 24, 2025. Updated all business contact information across the platform:
  - Phone: +92 316 150 6065
  - Address: Apartment 914, Elysium Tower, Opposite Centaurus, Jinnah Avenue, G-8, Islamabad, Pakistan
  - Business hours: 24/7 availability
  - Social media: Updated Facebook and Instagram links, removed Twitter
  - Updated footer pages (Help, Contact, About, Careers, Privacy, Terms)
  - Updated admin settings panel with correct business information
- June 24, 2025. Performance optimizations implemented:
  - Added HTTP cache headers for API responses (2-5 minutes)
  - Implemented React Query caching with appropriate stale times
  - Optimized image loading with lazy loading and reduced quality placeholders
  - Improved database queries with ordering
  - Added loading skeletons for better perceived performance
  - Reduced console.log statements to minimize performance overhead
- July 2, 2025. Interactive map location picker implemented:
  - Added LocationPicker component with clickable map for property creation/editing
  - Integrated OpenStreetMap with Leaflet for location selection
  - Added search functionality and popular location quick-select
  - Updated both listing forms to use interactive map instead of text inputs
  - Fixed Google Maps link to use precise coordinates when available
- July 2, 2025. Real-time currency exchange rates implemented:
  - Connected USD/PKR switcher to live exchange rate APIs
  - Added multiple API fallbacks for reliability (exchangerate-api.com, fxratesapi.com, open.er-api.com)
  - Enhanced currency switcher with current rate display and refresh functionality
  - Automatic rate updates every 4 hours with manual refresh option
  - Improved rate caching with localStorage backup
- July 2, 2025. Complete category management system implemented:
  - Added comprehensive CategoryManager component with full CRUD operations
  - Created category API endpoints (GET, POST, PUT, DELETE) with admin authentication
  - Integrated CategoryManager into admin settings panel as new "Categories" tab
  - Added dynamic category selection in both ListingForm and NewListingForm
  - Categories display with icons and fallback to hardcoded options for reliability
  - Categories properly filter active ones and support direct admin bypass

## User Preferences

Preferred communication style: Simple, everyday language.