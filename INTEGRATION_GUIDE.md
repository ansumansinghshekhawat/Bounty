# ThriftHub Project Integration Guide

## Overview

ThriftHub is a full-stack AI-powered thrifting marketplace. This document explains how all components connect and integrate.

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                       │
│  Browser → React Components → API Calls (Axios/SWR)        │
└──────────────────────────┬──────────────────────────────────┘
                           │
                    HTTP/REST/JSON
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              BACKEND API (Express.js)                       │
│  Routes → Controllers → Services → Database Queries        │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   PostgreSQL           Redis              External APIs
   (Database)         (Cache/Queue)    (Stripe, Claude, etc)
```

---

## Part 1: Frontend → Backend Communication

### Frontend Stack
- **Framework**: Next.js 14 with App Router
- **State Management**: Zustand + Context API
- **Data Fetching**: SWR + Axios
- **Styling**: Tailwind CSS
- **Charts**: Chart.js + React-ChartJS-2

### Backend Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Cache**: Redis
- **Auth**: JWT (RS256)

### API Flow Example: User Registration

```
1. Frontend (Login Page)
   ├─ User enters email, password, name
   ├─ Form validates locally
   └─ Calls: POST /api/auth/register

2. API Request
   ├─ axios.post('http://localhost:3000/auth/register', {
   │   email, password, displayName
   │ })
   └─ Headers: Content-Type: application/json

3. Backend Router (src/routes/auth.js)
   ├─ Receives request
   ├─ Validates input (express-validator)
   └─ Calls: AuthService.register()

4. Backend Service (src/services/AuthService.js)
   ├─ Hash password with bcryptjs
   ├─ Insert user into database
   ├─ Generate JWT tokens
   └─ Return user + tokens

5. Backend Response
   ├─ Status: 201 Created
   ├─ Body: {
   │   user: { id, email, displayName },
   │   accessToken: "eyJhb...",
   │   refreshToken: "eyJhb..."
   │ }
   └─ Set-Cookie: refreshToken (httpOnly)

6. Frontend (Login Page)
   ├─ Receive response
   ├─ Store accessToken in localStorage
   ├─ Store refreshToken in cookie (automatic)
   ├─ Update auth context
   └─ Redirect to /dashboard/feed
```

---

## Part 2: Database Connections

### PostgreSQL Connection (Backend)

**File**: `src/config/db.js`

```javascript
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// All queries use this pool
export const db = {
  query: (text, params) => pool.query(text, params)
};
```

**Usage in Services**:
```javascript
// src/services/ListingService.js
const result = await db.query(
  'INSERT INTO listings (seller_id, title, price_cents) VALUES ($1, $2, $3) RETURNING *',
  [userId, title, priceCents]
);
```

### Redis Connection (Backend)

**File**: `src/config/redis.js`

```javascript
import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL);

// Cache operations
export const setCache = (key, value, ttl = 3600) => {
  return redis.setex(key, ttl, JSON.stringify(value));
};

export const getCache = (key) => {
  return redis.get(key).then(data => data ? JSON.parse(data) : null);
};
```

**Usage**: Cache listing details, user preferences, search results

---

## Part 3: Authentication Flow

### JWT Token Flow

```
User Login
  ↓
Backend generates:
  ├─ accessToken (15 min expiry)
  │  └─ Stored in localStorage on frontend
  └─ refreshToken (7 day expiry)
     └─ Stored in httpOnly cookie (secure)

Frontend API Requests
  ├─ Include accessToken in header:
  │  Authorization: Bearer eyJhbG...
  └─ Server verifies JWT signature

Token Expiry
  ├─ If 401 response:
  │  └─ Axios interceptor calls POST /auth/refresh
  │     ├─ Send refreshToken (in cookie)
  │     ├─ Receive new accessToken
  │     └─ Retry original request
  └─ If refreshToken expired:
     └─ Redirect to /login
```

**Protected Routes Example**:
```javascript
// Frontend (components/auth/ProtectedRoute.jsx)
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return <Loading />;
  if (!user) return <redirect to="/login" />;
  
  return children;
}

// Backend (middleware/auth.js)
export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_PUBLIC_KEY);
  req.user = { id: decoded.sub };
  next();
};
```

---

## Part 4: AI Integration (Claude API)

### Claude API Usage

**File**: `src/services/AIService.js`

```javascript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export class AIService {
  static async rankListingsForUser(userId, listingIds) {
    // Fetch user preferences from database
    const prefs = await db.query('SELECT * FROM user_preferences WHERE user_id = $1', [userId]);
    
    // Fetch listing details
    const listings = await db.query('SELECT * FROM listings WHERE id = ANY($1)', [listingIds]);
    
    // Call Claude API
    const message = await client.messages.create({
      model: 'claude-opus-4-20250514',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: `Rank these items by relevance: ${JSON.stringify(listings)}`
      }]
    });
    
    // Parse response and cache
    const ranked = JSON.parse(message.content[0].text);
    await redis.setex(`rankings:${userId}`, 3600, JSON.stringify(ranked));
    
    return ranked;
  }
}
```

### Frontend Integration

```javascript
// components/feed/ForYouFeed.jsx
export function ForYouFeed() {
  const { data: feed } = useSWR('/listings/for-you', fetcher);
  // AI-ranked items displayed here
}
```

---

## Part 5: Payment Flow (Stripe)

### Payment Integration

**File**: `src/services/PaymentService.js`

```javascript
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export class PaymentService {
  static async createCheckoutSession(buyerId, listingId) {
    // Get listing details
    const listing = await db.query('SELECT * FROM listings WHERE id = $1', [listingId]);
    
    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: listing.price_cents,
      currency: 'usd',
      metadata: { buyerId, listingId }
    });
    
    // Create order in database
    const order = await db.query(
      'INSERT INTO orders (...) VALUES (...) RETURNING id',
      [...]
    );
    
    return { orderId: order.id, clientSecret: paymentIntent.client_secret };
  }
  
  static async handlePaymentSuccess(paymentIntentId) {
    // Update order status
    // Mark listing as sold
    // Send confirmation email
  }
}
```

### Frontend Checkout

```javascript
// components/checkout/PaymentForm.jsx
import { CardElement, useStripe } from '@stripe/react-stripe-js';

export function PaymentForm({ clientSecret, orderId }) {
  const stripe = useStripe();
  
  const handleSubmit = async (e) => {
    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: cardElement, billing_details: {...} }
    });
    
    if (result.paymentIntent.status === 'succeeded') {
      // Order confirmed
      window.location.href = `/order-confirmation/${orderId}`;
    }
  };
  
  return (...)
}
```

---

## Part 6: Real-Time Features (WebSocket)

### Message System

```javascript
// Backend (src/websocket/socket.js)
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL }
});

io.on('connection', (socket) => {
  const userId = verifyToken(socket.handshake.auth.token);
  
  // Join user room
  socket.join(`user:${userId}`);
  
  // Handle new message
  socket.on('send_message', async (data) => {
    // Save to database
    const message = await db.query('INSERT INTO messages ...');
    
    // Broadcast to recipient
    io.to(`user:${data.recipientId}`).emit('message_received', message);
  });
});

// Frontend (hooks/useWebSocket.js)
import { io } from 'socket.io-client';

export function useWebSocket() {
  const [messages, setMessages] = useState([]);
  
  useEffect(() => {
    const socket = io('http://localhost:3000', {
      auth: { token: localStorage.getItem('accessToken') }
    });
    
    socket.on('message_received', (message) => {
      setMessages(prev => [...prev, message]);
    });
    
    return () => socket.disconnect();
  }, []);
  
  return { messages };
}
```

---

## Part 7: Image Upload & Storage

### Image Upload Process

```javascript
// Frontend (components/listing/ListingForm.jsx)
const handleImageUpload = async (files) => {
  const formData = new FormData();
  files.forEach(file => formData.append('images', file));
  
  const response = await api.post('/listings/upload-images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  
  setImages(response.data.images); // URLs from Cloudinary
};

// Backend (src/routes/listings.js)
router.post('/upload-images', upload.array('images', 10), async (req, res) => {
  const imageService = new ImageService();
  const uploadedImages = await imageService.uploadToCloudinary(req.files);
  res.json({ images: uploadedImages });
});

// Service (src/services/ImageService.js)
export class ImageService {
  async uploadToCloudinary(files) {
    const cloudinary = require('cloudinary').v2;
    
    const uploads = files.map(file =>
      cloudinary.uploader.upload(file.path, {
        folder: 'thrifthub/listings',
        transformation: [{ width: 500, height: 500, crop: 'fill' }]
      })
    );
    
    return Promise.all(uploads);
  }
}
```

---

## Part 8: Caching Strategy

### Cache Layers

```javascript
// Level 1: Browser Cache (Frontend)
// SWR automatically caches with: swr({ revalidateOnFocus: false })

// Level 2: Redis Cache (Backend)
// Set after query:
await redis.setex(`listing:${id}`, 3600, JSON.stringify(listing));

// Get from cache:
const cached = await redis.get(`listing:${id}`);

// Invalidate on update:
await redis.del(`listing:${id}`);

// Level 3: Database Indexes
// For fast queries: INDEX on (seller_id), (category), (created_at)
```

### Example: Listing Detail Page

```
1. Frontend requests: GET /listings/123
2. Backend checks: Redis.get('listing:123')
3. If cache hit: Return cached data (instant)
4. If cache miss:
   - Query database
   - Store in Redis (1 hour TTL)
   - Return to client
5. On listing update:
   - Update database
   - Delete cache: Redis.del('listing:123')
   - Next request rebuilds cache
```

---

## Part 9: Error Handling

### Unified Error Pattern

```javascript
// Backend Custom Error (src/utils/errors.js)
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Usage in service
if (!listing) {
  throw new AppError('Listing not found', 404);
}

// Global error handler (src/middleware/errorHandler.js)
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: {
      message: err.message,
      code: err.code,
      statusCode
    }
  });
});

// Frontend error handling (services/api.js)
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
});

api.interceptors.response.use(
  response => response,
  error => {
    const message = error.response?.data?.error?.message || 'Request failed';
    toast.error(message);
    return Promise.reject(error);
  }
);
```

---

## Part 10: Local Development Setup

### Step-by-Step

```bash
# 1. Clone and install
git clone https://github.com/yourrepo/thrift-hub
cd thrift-hub

# 2. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 3. Start Docker services
cd ..
docker-compose up -d

# 4. Setup database
cd backend
npm run migrate
npm run seed

# 5. Start both servers (in separate terminals)
# Terminal 1 - Backend
cd backend && npm run dev
# Output: Server running on http://localhost:3000

# Terminal 2 - Frontend
cd frontend && npm run dev
# Output: App running on http://localhost:3001

# 6. Open browser
# Go to http://localhost:3001
```

### Testing the Flow

```bash
# 1. Register a user
POST http://localhost:3000/auth/register
Body: { email, password, displayName }

# 2. List a item
POST http://localhost:3000/listings
Header: Authorization: Bearer {accessToken}
Body: { title, description, price_cents, ... }

# 3. View listing
GET http://localhost:3000/listings/{id}

# 4. Search
GET http://localhost:3000/search?q=denim&category=bottoms

# 5. Create order
POST http://localhost:3000/orders
Header: Authorization: Bearer {accessToken}
Body: { listingId, ... }
```

---

## Part 11: Deployment Architecture

### Frontend Deployment (Vercel)

```
GitHub Push
  ↓
Vercel Auto-Deploy
  ├─ Build: npm run build
  ├─ Test: npm run test
  ├─ Deploy to CDN
  └─ Live at: https://thrift-hub.vercel.app
```

### Backend Deployment (AWS Lambda + API Gateway)

```
GitHub Push
  ↓
GitHub Actions CI/CD
  ├─ Tests
  ├─ Build
  └─ Deploy to AWS Lambda
     ├─ Function: thrifthub-api
     ├─ Trigger: API Gateway
     ├─ Database: Aurora RDS
     └─ Cache: ElastiCache
```

---

## Part 12: Environment Variables Mapping

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3000  (points to backend)
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
```

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@localhost:5432/thrifthub_dev
REDIS_URL=redis://localhost:6379
STRIPE_SECRET_KEY=sk_test_...
ANTHROPIC_API_KEY=sk-ant-...
```

**Key Point**: Frontend can only access `NEXT_PUBLIC_*` variables. All sensitive keys stay in backend `.env`.

---

## Quick Reference: Data Flow

```
USER ACTION → FRONTEND → BACKEND → DATABASE → RESPONSE → FRONTEND UPDATE

Example: Creating a listing
1. User fills form (title, price, images)
2. Frontend validates input
3. POST /listings with multipart/form-data
4. Backend: Upload images → Save to database
5. Return: { listingId, imageUrls }
6. Frontend: Navigate to /listings/{listingId}
7. GET /listings/{listingId}
8. Backend: Query database + cache result
9. Display listing detail page
```

---

## Troubleshooting Connection Issues

```bash
# Frontend can't reach backend?
✓ Check NEXT_PUBLIC_API_URL
✓ Verify backend is running: curl http://localhost:3000/health

# Can't connect to database?
✓ Check DATABASE_URL
✓ Verify PostgreSQL is running: docker-compose logs postgres
✓ Run: npm run migrate

# Can't connect to Redis?
✓ Check REDIS_URL
✓ Verify Redis is running: docker-compose logs redis
✓ Test: redis-cli ping

# Stripe webhook not working?
✓ Start Stripe CLI: stripe listen
✓ Get forwarding URL
✓ Add to STRIPE_WEBHOOK_SECRET

# Claude API not working?
✓ Check ANTHROPIC_API_KEY
✓ Verify key format: sk-ant-...
✓ Test endpoint separately
```

---

This integration guide shows how all pieces connect. For specific implementation details, refer to BACKEND_STRUCTURE.md and FRONTEND_STRUCTURE.md.
