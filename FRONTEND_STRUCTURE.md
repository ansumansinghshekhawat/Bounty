# Frontend Folder Structure & File Guide

```
frontend/
├── public/
│   ├── images/
│   │   ├── logo.svg
│   │   ├── placeholder.jpg
│   │   └── icons/
│   │       ├── heart.svg
│   │       ├── save.svg
│   │       └── share.svg
│   └── fonts/
│       └── (custom fonts if needed)
│
├── src/
│   ├── app/
│   │   ├── layout.jsx               # Root layout, meta tags
│   │   ├── page.jsx                 # Homepage / landing
│   │   ├── globals.css              # Global styles
│   │   │
│   │   ├── (auth)/                  # Auth route group
│   │   │   ├── layout.jsx
│   │   │   ├── login/page.jsx
│   │   │   ├── register/page.jsx
│   │   │   └── oauth-callback/page.jsx
│   │   │
│   │   ├── (dashboard)/             # Dashboard route group
│   │   │   ├── layout.jsx           # Dashboard wrapper + navigation
│   │   │   ├── page.jsx             # Dashboard home / redirect
│   │   │   ├── feed/page.jsx        # For-You feed (main)
│   │   │   ├── search/page.jsx      # Search results
│   │   │   ├── [id]/page.jsx        # Listing detail
│   │   │   ├── messages/page.jsx    # Inbox
│   │   │   ├── saved/page.jsx       # Wishlist / Saved items
│   │   │   ├── cart/page.jsx        # Shopping cart
│   │   │   │
│   │   │   └── seller/              # Seller routes
│   │   │       ├── layout.jsx
│   │   │       ├── dashboard/page.jsx      # Seller stats
│   │   │       ├── listings/page.jsx       # My listings
│   │   │       ├── create/page.jsx        # Create new listing
│   │   │       ├── edit/[id]/page.jsx     # Edit listing
│   │   │       ├── orders/page.jsx        # Sales orders
│   │   │       ├── reviews/page.jsx       # Reviews received
│   │   │       └── settings/page.jsx      # Shop settings
│   │   │
│   │   ├── profile/[username]/page.jsx
│   │   ├── checkout/page.jsx
│   │   ├── order-confirmation/[id]/page.jsx
│   │   ├── about/page.jsx
│   │   ├── terms/page.jsx
│   │   ├── privacy/page.jsx
│   │   │
│   │   └── api/                     # API routes
│   │       ├── auth/[...nextauth]/route.js
│   │       └── webhooks/stripe/route.js
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.jsx           # Top navigation
│   │   │   ├── Footer.jsx           # Footer
│   │   │   ├── Navigation.jsx       # Mobile nav
│   │   │   ├── Sidebar.jsx          # Desktop sidebar
│   │   │   ├── Loading.jsx          # Spinner/skeleton
│   │   │   ├── Toast.jsx            # Notifications
│   │   │   ├── Modal.jsx            # Reusable modal
│   │   │   └── Button.jsx           # Button variants
│   │   │
│   │   ├── listing/
│   │   │   ├── ListingCard.jsx      # Grid card component
│   │   │   ├── ListingDetail.jsx    # Full detail view
│   │   │   ├── ListingForm.jsx      # Create/edit form
│   │   │   ├── ImageCarousel.jsx    # Image gallery
│   │   │   ├── PriceHistory.jsx     # Price chart
│   │   │   ├── SellerInfo.jsx       # Seller card
│   │   │   └── RelatedItems.jsx     # Recommendations
│   │   │
│   │   ├── feed/
│   │   │   ├── ForYouFeed.jsx       # Main discovery feed
│   │   │   ├── FeedCard.jsx         # Swipeable card
│   │   │   ├── FeedFilters.jsx      # Filter panel
│   │   │   └── FeedLoader.jsx       # Infinite scroll handler
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   ├── OAuthButtons.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── checkout/
│   │   │   ├── ShippingForm.jsx
│   │   │   ├── PaymentForm.jsx      # Stripe Elements
│   │   │   ├── OrderSummary.jsx
│   │   │   └── OrderConfirmation.jsx
│   │   │
│   │   ├── seller/
│   │   │   ├── SellerProfile.jsx
│   │   │   ├── SellerStats.jsx      # Dashboard cards
│   │   │   ├── AnalyticsChart.jsx   # Chart.js wrapper
│   │   │   ├── SalesTable.jsx
│   │   │   ├── PriceAutomation.jsx
│   │   │   └── DemandHeatmap.jsx
│   │   │
│   │   ├── messaging/
│   │   │   ├── MessageThread.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   └── ConversationList.jsx
│   │   │
│   │   └── social/
│   │       ├── FollowButton.jsx
│   │       ├── ReviewStars.jsx
│   │       ├── ReviewForm.jsx
│   │       └── ShareButton.jsx
│   │
│   ├── hooks/
│   │   ├── useAuth.js              # Auth context + logout
│   │   ├── useApi.js               # SWR wrapper
│   │   ├── useInfiniteScroll.js    # Infinite scroll
│   │   ├── useWebSocket.js         # WebSocket connection
│   │   ├── useLocalStorage.js      # Persistent state
│   │   ├── useDebounce.js
│   │   ├── usePagination.js
│   │   └── useModal.js
│   │
│   ├── services/
│   │   ├── api.js                  # Axios instance
│   │   ├── auth.js                 # Auth API calls
│   │   ├── listings.js             # Listing API calls
│   │   ├── orders.js               # Order API calls
│   │   ├── search.js               # Search API calls
│   │   ├── messages.js             # Message API calls
│   │   └── analytics.js            # Event tracking
│   │
│   ├── context/
│   │   ├── AuthContext.jsx         # Auth state
│   │   ├── CartContext.jsx         # Cart state
│   │   └── NotificationContext.jsx # Toast state
│   │
│   ├── lib/
│   │   ├── auth.js                 # JWT decode
│   │   ├── formatters.js           # Currency, date
│   │   ├── validators.js           # Client validation
│   │   ├── constants.js            # Categories, enums
│   │   └── classNames.js           # Conditional CSS
│   │
│   ├── styles/
│   │   ├── globals.css             # Reset, utilities
│   │   ├── variables.css           # CSS custom properties
│   │   └── responsive.css          # Media queries
│   │
│   └── __tests__/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── services/
│
├── tailwind.config.js
├── next.config.js
├── postcss.config.js
├── jest.config.js
├── .env.example
├── .env.local (local only)
├── .env.production
├── package.json
└── README.md

# File Count & Sizes

## Page Routes: 20+ files
- Auth pages: 3
- Dashboard pages: 8+
- Seller pages: 6+
- Other pages: 4+

## Components: 40+ files
- Common: 8
- Listing: 7
- Feed: 4
- Auth: 4
- Checkout: 4
- Seller: 6
- Messaging: 3
- Social: 4

## Hooks: 8 files
## Services: 7 files
## Context: 3 files
## Lib: 5 files

**Total Frontend Files: 100+**
**Total Frontend Code: ~8000-10000 lines**

# Key Files to Create First

## 1. app/layout.jsx
- Root metadata
- Provider wrappers
- Navigation

## 2. app/(auth)/login/page.jsx
- Login form
- API integration

## 3. components/common/Header.jsx
- Navigation
- User menu

## 4. hooks/useAuth.js
- Auth context
- Login/logout

## 5. services/api.js
- Axios wrapper
- Interceptors

# Environment Variables (.env.local)

```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_KEY=pk_test_dummy
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_dummy
CLERK_SECRET_KEY=sk_test_dummy
```

# Build & Deployment

## Local Development
```bash
npm install
npm run dev
# App on http://localhost:3001
```

## Production Build
```bash
npm run build
npm run start
```

## Deploy to Vercel
```bash
vercel deploy --prod
```

# Tech Stack

- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Chart.js (analytics)
- Stripe.js (payments)
- SWR (data fetching)
- Zustand (state management)
