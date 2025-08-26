# Overview

This is a full-stack online training platform built with modern web technologies. The application enables course management, live training sessions, user enrollment, and e-learning functionality. It follows a clean architecture pattern with a React-based frontend, Express.js backend, PostgreSQL database using Drizzle ORM, and comprehensive authentication system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system and Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for client-side routing with protected routes
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Authentication**: Context-based auth provider with session management

## Backend Architecture
- **Framework**: Express.js with TypeScript in ES module format
- **Authentication**: Passport.js with local strategy using session-based auth with PostgreSQL session store
- **File Uploads**: Multer middleware for handling file uploads with validation
- **Password Security**: Node.js crypto module with scrypt for secure password hashing
- **API Design**: RESTful endpoints with role-based authorization middleware
- **Real-time Communication**: WebSocket server for live sessions functionality

## Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Comprehensive e-learning schema including:
  - User management with role-based access (student, instructor, admin)
  - Course hierarchy with categories, modules, and lessons
  - Enrollment system with progress tracking
  - Live session booking and management
  - Order processing and payment integration
  - File upload management
  - Review and rating system

## Authentication & Authorization
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Role-Based Access**: Three-tier role system (student, instructor, admin) with route protection
- **Password Security**: Async scrypt hashing with salt for password storage
- **Session Configuration**: Secure cookies with HTTP-only flags and environment-based security settings

## Development & Build Configuration
- **Build System**: Vite for frontend with esbuild for backend bundling
- **TypeScript**: Strict configuration with path mapping for clean imports
- **Development**: Hot module replacement with Vite and tsx for backend development
- **Deployment**: Production build optimization with static asset serving

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL with WebSocket support for database connections
- **Connection Pooling**: Neon serverless pool for efficient database connection management

## Payment Processing
- **Stripe**: Integration for course payments and subscription management with React Stripe.js components

## UI Components & Styling
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

## File Handling
- **Multer**: Middleware for handling multipart form data and file uploads with type and size validation

## Development Tools
- **Replit Integration**: Vite plugins for Replit-specific development features including cartographer and runtime error overlay
- **WebSocket**: ws library for real-time communication in live sessions