# Trupti Dance Academy

## Overview

This is a full-stack web application for Trupti Dance Academy / Trupti DanceFit, a dance and fitness studio located in Melissa, Texas. The website promotes dance and fitness classes (including BollyX fitness and Bollywood dance), allows visitors to browse class offerings, submit enquiries, and enroll in classes with integrated payment processing through Stripe.

The application serves multiple user types:
- **Public visitors** can browse classes, view instructor information, submit enquiries, and enroll in classes
- **Administrators** can manage classes, view enrollments, track payments, and handle enquiries through a protected admin dashboard

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled using Vite
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **Styling**: Tailwind CSS with custom theme configuration supporting light/dark mode
- **Component Library**: shadcn/ui components built on Radix UI primitives
- **State Management**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful API with route definitions shared between client and server via `/shared/routes.ts`
- **Session Management**: Express-session with MemoryStore for admin authentication
- **Password Security**: bcrypt for password hashing

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Schema Location**: `/shared/schema.ts` - defines tables for admin_users, classes, enquiries, enrollments, and payments
- **Schema Validation**: drizzle-zod generates Zod schemas from database tables

### Authentication & Authorization
- Admin authentication uses session-based cookies
- Protected admin routes use middleware that checks for `req.session.adminId`
- Passwords are hashed using bcrypt before storage

### Enrollment Flow
- **Current Status**: Direct enrollment without payment (payment integration planned for Phase 2)
- **Flow**: Students fill out enrollment form and are immediately enrolled with "ENROLLED" status
- **Future**: Stripe payment integration can be added later when ready

### Project Structure
```
├── client/           # React frontend
│   ├── src/
│   │   ├── components/   # UI components (shadcn/ui)
│   │   ├── pages/        # Route pages
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utilities and providers
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database operations
│   └── db.ts         # Database connection
├── shared/           # Shared code between client/server
│   ├── schema.ts     # Drizzle database schema
│   └── routes.ts     # API route type definitions
└── migrations/       # Database migrations
```

### Build System
- Development: tsx runs TypeScript directly
- Production: Custom build script using esbuild for server and Vite for client
- Output: Server bundled to `dist/index.cjs`, client assets to `dist/public`

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Database toolkit for TypeScript with type-safe queries

### Payment Processing
- **Stripe**: Handles payment collection via Checkout sessions
- **Environment Variable**: `STRIPE_SECRET_KEY` required for payment functionality

### Session Management
- **express-session**: Session middleware for Express
- **memorystore**: In-memory session store (suitable for development; consider PostgreSQL session store for production via `connect-pg-simple`)

### UI Framework
- **Radix UI**: Accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: For component variant management

### Form & Validation
- **Zod**: Schema validation for API requests and forms
- **React Hook Form**: Form state management
- **@hookform/resolvers**: Connects Zod validation to React Hook Form