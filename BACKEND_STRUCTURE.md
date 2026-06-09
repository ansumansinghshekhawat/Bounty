# Backend Folder Structure & File Guide

```
backend/
├── src/
│   ├── index.js                    # Express app entry point
│   ├── config/
│   │   ├── db.js                   # PostgreSQL connection pool
│   │   ├── redis.js                # Redis client
│   │   ├── env.js                  # Environment validation
│   │   ├── stripe.js               # Stripe client (dummy for now)
│   │   ├── claude.js               # Anthropic client (dummy for now)
│   │   └── cloudinary.js           # Image storage (dummy for now)
│   │
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification
│   │   ├── errorHandler.js         # Global error handler
│   │   ├── requestLogger.js        # Request/response logging
│   │   ├── rateLimiter.js          # Rate limiting
│   │   ├── cors.js                 # CORS configuration
│   │   └── validator.js            # Input validation
│   │
│   ├── models/
│   │   ├── User.js                 # User queries
│   │   ├── Listing.js              # Listing queries
│   │   ├── Order.js                # Order queries
│   │   ├── Review.js               # Review queries
│   │   ├── Message.js              # Message queries
│   │   └── Analytics.js            # Analytics queries
│   │
│   ├── routes/
│   │   ├── auth.js                 # POST /auth/register, /auth/login, /auth/refresh
│   │   ├── users.js                # GET /users/:id, PATCH /users/:id
│   │   ├── listings.js             # CRUD /listings, /listings/search
│   │   ├── orders.js               # POST /orders, PATCH /orders/:id/status
│   │   ├── reviews.js              # POST /orders/:id/reviews
│   │   ├── messages.js             # GET /messages, POST /messages
│   │   ├── search.js               # GET /search with filters
│   │   ├── ai.js                   # POST /ai/rank, /ai/suggest-price, /ai/tag
│   │   ├── analytics.js            # POST /analytics/events
│   │   ├── admin.js                # Admin endpoints
│   │   └── health.js               # GET /health for monitoring
│   │
│   ├── services/
│   │   ├── AuthService.js          # JWT + bcrypt logic
│   │   ├── ListingService.js       # Business logic for listings
│   │   ├── OrderService.js         # Order lifecycle
│   │   ├── PaymentService.js       # Stripe integration (dummy)
│   │   ├── SearchService.js        # Database + cache queries
│   │   ├── AIService.js            # Claude API calls (dummy)
│   │   ├── ImageService.js         # Cloudinary (dummy)
│   │   ├── EmailService.js         # SendGrid (dummy)
│   │   ├── SocialService.js        # Follow, recommendations
│   │   └── AnalyticsService.js     # Event aggregation
│   │
│   ├── jobs/
│   │   ├── processors/
│   │   │   ├── resizeImages.js     # Image processing
│   │   │   ├── sendEmails.js       # Email notifications
│   │   │   ├── rankItems.js        # AI ranking batch
│   │   │   └── expireListings.js   # Listing expiration
│   │   └── handlers/
│   │       └── sqsHandler.js       # Background job consumer
│   │
│   ├── utils/
│   │   ├── asyncHandler.js         # Express async wrapper
│   │   ├── errors.js               # Custom error classes
│   │   ├── logger.js               # Winston logging
│   │   ├── validators.js           # Input validation schemas
│   │   ├── transformers.js         # DTO mappings
│   │   └── constants.js            # App constants
│   │
│   ├── database/
│   │   ├── schema.sql              # Database schema DDL
│   │   ├── migrations/             # Migration files
│   │   └── seeds/                  # Seed data
│   │
│   └── scripts/
│       ├── migrate.js              # Run migrations
│       ├── seed.js                 # Seed test data
│       └── cleanup.js              # Database cleanup
│
├── tests/
│   ├── unit/                       # Unit tests
│   ├── integration/                # Integration tests
│   └── e2e/                        # End-to-end tests
│
├── .env.example                    # Environment template
├── .env.test                       # Test environment
├── docker-compose.yml              # Local dev services
├── package.json                    # Dependencies
├── .eslintrc.js                    # Linting config
├── jest.config.js                  # Testing config
└── README.md                       # Backend documentation

# Key Files to Create First

## 1. src/index.js
- Express server setup
- Middleware initialization
- Route registration
- Error handling

## 2. src/config/db.js
- PostgreSQL connection pool
- Connection testing

## 3. src/middleware/auth.js
- JWT verification
- User extraction

## 4. src/routes/auth.js
- Register endpoint
- Login endpoint
- Token refresh

## 5. src/services/AuthService.js
- Password hashing
- Token generation
- User management

## Usage Instructions

1. Copy all files from backend/ folder
2. Run: npm install (uses package.json)
3. Copy .env.example to .env and fill in values
4. Run: npm run migrate (sets up database)
5. Run: npm run seed (adds test data)
6. Run: npm run dev (starts server on port 3000)

## Environment Variables (.env)

```
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/thrifthub_dev

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_PRIVATE_KEY=your-private-key-here
JWT_PUBLIC_KEY=your-public-key-here

# Stripe (Dummy for now)
STRIPE_SECRET_KEY=sk_test_dummy

# Anthropic Claude (Dummy for now)
ANTHROPIC_API_KEY=sk-ant-dummy

# Cloudinary (Dummy for now)
CLOUDINARY_URL=cloudinary://dummy

# Server
NODE_ENV=development
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001
```

## File Sizes (Approximate)

- index.js: 200 lines
- Config files: 100-150 lines each
- Middleware files: 100-200 lines each
- Routes: 200-400 lines each
- Services: 300-500 lines each
- Models: 200-300 lines each

## Total Backend Code: ~6000-8000 lines
