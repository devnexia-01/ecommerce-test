# E-Commerce Platform Backend

## Overview

This is a Node.js/Express backend for a full-featured e-commerce platform. The system handles user authentication, product management, order processing, payment integration with Stripe, and AI-powered product search. It uses PostgreSQL for data persistence and Cloudinary for image storage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Framework
- **Express.js (v5.1.0)**: Core web framework handling HTTP requests, routing, and middleware
- **Node.js with ES Modules**: Modern JavaScript using import/export syntax (type: "module" in package.json)

### Authentication & Authorization
- **JWT-based authentication**: Token stored in HTTP-only cookies for security
- **bcrypt**: Password hashing with salt rounds of 10
- **Role-based access control**: Two roles (User, Admin) with middleware-based authorization
- **Password reset flow**: Crypto-generated tokens with 15-minute expiration, sent via email

**Design rationale**: JWT in HTTP-only cookies prevents XSS attacks while maintaining stateless authentication. Role-based middleware allows flexible permission control across routes.

### Database Architecture
- **PostgreSQL**: Primary relational database using the `pg` client
- **Schema-first approach**: Table creation through dedicated model files in `/models` directory
- **Database structure**:
  - `users`: Authentication and profile data with avatar support
  - `products`: Product catalog with JSONB for images, ratings, and stock tracking
  - `orders`: Order management with status tracking (Processing, Shipped, Delivered, Cancelled)
  - `order_items`: Line items linking products to orders
  - `shipping_info`: Delivery address details
  - `payments`: Payment tracking with Stripe integration
  - `reviews`: Product reviews with rating system (0-5 scale)

**Design rationale**: PostgreSQL's JSONB type provides flexibility for storing image arrays and complex data while maintaining relational integrity. Foreign key constraints with CASCADE deletes ensure data consistency.

### File Upload & Storage
- **express-fileupload**: Handles multipart form data with temporary file storage
- **Cloudinary**: Cloud-based image CDN for product and avatar images
- **Image processing**: Automatic scaling to 1000px width with quality optimization

**Design rationale**: Cloudinary offloads image storage and provides automatic CDN distribution, improving performance and reducing server storage requirements.

### Payment Processing
- **Stripe**: Payment intent-based checkout flow
- **Webhook integration**: Real-time payment status updates via `/api/v1/payment/webhook`
- **Payment states**: Pending, Paid, Failed tracked in payments table

**Design rationale**: Stripe's payment intents provide strong customer authentication (SCA) compliance and handle complex payment flows. Webhooks ensure reliable payment status synchronization.

### API Architecture
- **RESTful design**: Resource-based routes with standard HTTP methods
- **Route organization**:
  - `/api/v1/auth/*`: User authentication and profile management
  - `/api/v1/products/*`: Product CRUD operations
  - `/api/v1/orders/*`: Order placement and tracking
  - `/api/v1/admin/*`: Admin-only operations (user management, dashboard stats)
- **Middleware pipeline**: CORS → Body parsing → Cookie parsing → File upload → Auth → Route handlers → Error handling

### AI Integration
- **Google Gemini 2.0 Flash**: AI-powered product search and recommendations
- **Natural language processing**: Users can search using conversational queries
- **Product filtering**: AI analyzes user intent and matches against product catalog

**Design rationale**: Gemini API provides cost-effective natural language understanding for enhancing product discovery without complex search infrastructure.

### Error Handling
- **Centralized error middleware**: Custom ErrorHandler class with status codes
- **Async error wrapper**: `catchAsyncErrors` utility prevents try-catch boilerplate
- **Error standardization**: Consistent error response format across all endpoints

### Security Features
- **CORS configuration**: Whitelist-based origin validation for frontend and dashboard
- **HTTP-only cookies**: Prevents client-side JavaScript access to tokens
- **Input validation**: SQL parameterized queries prevent injection attacks
- **Password constraints**: 8-16 character requirement with bcrypt hashing

## External Dependencies

### Payment Services
- **Stripe API (v18.4.0)**: Payment processing, webhook handling, and payment intent creation
- **Webhook endpoint**: `/api/v1/payment/webhook` for real-time payment status updates

### Cloud Services
- **Cloudinary**: Image upload, storage, transformation, and CDN delivery
- **Configuration**: Requires cloud_name, api_key, and api_secret

### AI Services
- **Google Gemini API**: Natural language product search and recommendations
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`

### Email Services
- **Nodemailer (v7.0.5)**: SMTP-based email delivery for password resets
- **Configuration**: Requires SMTP host, port, service, and credentials

### Database
- **PostgreSQL**: Relational database with connection via `pg` client
- **Connection options**: Supports both connection string (DATABASE_URL) and individual parameters (PGUSER, PGHOST, PGDATABASE, PGPASSWORD, PGPORT)
- **Default local config**: postgres://postgres:12345678@localhost:5432/mern_ecommerce_store

### Environment Variables Required
```
PORT
FRONTEND_URL
DASHBOARD_URL
JWT_SECRET_KEY
JWT_EXPIRES_IN
COOKIE_EXPIRES_IN
CLOUDINARY_CLIENT_NAME
CLOUDINARY_CLIENT_API
CLOUDINARY_CLIENT_SECRET
STRIPE_WEBHOOK_SECRET
GEMINI_API_KEY
SMTP_HOST
SMTP_SERVICE
SMTP_PORT
SMTP_MAIL
SMTP_PASSWORD
DATABASE_URL (or PGUSER, PGHOST, PGDATABASE, PGPASSWORD, PGPORT)
```

## Replit Setup (October 16, 2025)

### Initial Configuration
The project has been successfully set up for the Replit environment:

1. **Database Configuration**: Updated `database/db.js` to use Replit's PostgreSQL environment variables with local fallbacks
   - Uses DATABASE_URL if available, otherwise falls back to individual PG* variables
   - Default local config maintained for development

2. **Environment Variables**: Configured in `config/config.env` with defaults:
   - PORT: 3000 (backend runs on port 3000)
   - JWT_SECRET_KEY: Default value (change in production via Secrets)
   - JWT_EXPIRES_IN: 7 days
   - COOKIE_EXPIRES_IN: 7 days

3. **Workflow**: Backend server runs on port 3000 using `npm run dev` (nodemon for development)

4. **Deployment**: Configured for VM deployment target using `npm start`
   - VM deployment chosen because this is a stateful backend API with database connections

### Required Setup Steps

**Before deploying to production:**

1. **PostgreSQL Database**:
   - Create a PostgreSQL database using Replit's Database tool
   - This will automatically provide DATABASE_URL and PG* environment variables
   - Database tables will be created automatically on first run

2. **Environment Secrets** (set via Replit Secrets):
   - `JWT_SECRET_KEY`: Strong random string for JWT signing
   - `SMTP_MAIL`: Gmail address for sending emails
   - `SMTP_PASSWORD`: Gmail app password
   - `CLOUDINARY_CLIENT_NAME`: Cloudinary cloud name
   - `CLOUDINARY_CLIENT_API`: Cloudinary API key
   - `CLOUDINARY_CLIENT_SECRET`: Cloudinary API secret
   - `STRIPE_SECRET_KEY`: Stripe secret key
   - `STRIPE_WEBHOOK_SECRET`: Stripe webhook secret
   - `GEMINI_API_KEY`: Google Gemini API key

3. **Frontend/Dashboard URLs** (update when deploying):
   - `FRONTEND_URL`: Public URL of your frontend application
   - `DASHBOARD_URL`: Public URL of your admin dashboard

### Development Notes
- Server runs on localhost:3000 (backend only)
- Frontend and dashboard are separate applications that consume this API
- All tables are created automatically via `utils/createTables.js` on server start
- CORS is configured to allow requests from FRONTEND_URL and DASHBOARD_URL