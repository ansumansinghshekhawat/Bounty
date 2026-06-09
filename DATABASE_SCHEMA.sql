-- ThriftHub Database Schema (PostgreSQL)
-- Run with: psql -h localhost -U postgres -d thrifthub_dev -f schema.sql

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- USERS TABLE (Authentication & Profiles)
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  phone VARCHAR(20),
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(20) DEFAULT 'buyer', -- buyer, seller, admin
  is_verified_seller BOOLEAN DEFAULT FALSE,
  stripe_customer_id VARCHAR(255) UNIQUE,
  clerk_user_id VARCHAR(255) UNIQUE,
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_verified_seller (is_verified_seller)
);

-- ============================================================
-- SELLER PROFILES TABLE
-- ============================================================
CREATE TABLE seller_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(150),
  bio TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_badge_type VARCHAR(50), -- trusted, premium, vintage_expert
  commission_rate DECIMAL(5,2) DEFAULT 15.00,
  payout_stripe_account VARCHAR(255),
  total_sales INT DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  avg_response_time_hours INT,
  return_rate DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_verified (is_verified),
  INDEX idx_rating (rating DESC)
);

-- ============================================================
-- LISTINGS TABLE (Items for Sale)
-- ============================================================
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  subcategory VARCHAR(50),
  brand VARCHAR(100),
  size VARCHAR(20),
  color VARCHAR(50),
  condition VARCHAR(20) DEFAULT 'good', -- like_new, excellent, good, fair
  price_cents BIGINT NOT NULL,
  original_retail_price_cents BIGINT,
  quantity INT DEFAULT 1,
  
  -- AI/Search fields
  ai_tags JSONB, -- {"category": "dress", "colors": ["blue"], "style": ["vintage"]}
  
  -- Image handling
  images JSONB, -- [{"url": "...", "thumb": "...", "alt": "..."}]
  main_image_url TEXT,
  
  -- Status & visibility
  status VARCHAR(20) DEFAULT 'draft', -- draft, active, sold, delisted
  is_featured BOOLEAN DEFAULT FALSE,
  featured_until TIMESTAMP,
  view_count INT DEFAULT 0,
  save_count INT DEFAULT 0,
  
  -- Sustainability metadata
  carbon_footprint_kg DECIMAL(5,2),
  material_composition JSONB,
  
  -- Engagement
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '90 days'),
  
  INDEX idx_seller_id (seller_id),
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at DESC),
  INDEX idx_is_featured (is_featured, featured_until),
  FULLTEXT INDEX ft_title_desc (title, description)
);

-- ============================================================
-- SAVED ITEMS TABLE (Wishlists)
-- ============================================================
CREATE TABLE saved_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(user_id, listing_id),
  INDEX idx_user_id (user_id),
  INDEX idx_listing_id (listing_id)
);

-- ============================================================
-- ORDERS TABLE (Transactions)
-- ============================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES users(id),
  seller_id UUID NOT NULL REFERENCES users(id),
  listing_id UUID NOT NULL REFERENCES listings(id),
  
  price_cents BIGINT NOT NULL,
  commission_cents BIGINT NOT NULL,
  seller_payout_cents BIGINT NOT NULL,
  
  status VARCHAR(20) DEFAULT 'pending', -- pending, paid, shipped, delivered, returned, refunded
  payment_method VARCHAR(20) DEFAULT 'stripe', -- stripe, paypal
  stripe_payment_intent_id VARCHAR(255),
  
  -- Shipping
  shipping_address_line1 VARCHAR(255),
  shipping_address_line2 VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(50),
  shipping_zip VARCHAR(20),
  shipping_country VARCHAR(2) DEFAULT 'US',
  shipping_label_url TEXT,
  tracking_number VARCHAR(100),
  shipped_at TIMESTAMP,
  delivered_at TIMESTAMP,
  
  -- Dispute handling
  dispute_status VARCHAR(20) DEFAULT 'none', -- none, opened, resolved, refunded
  dispute_reason TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days'),
  
  INDEX idx_buyer_id (buyer_id),
  INDEX idx_seller_id (seller_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at DESC),
  INDEX idx_payment_intent_id (stripe_payment_intent_id)
);

-- ============================================================
-- REVIEWS TABLE
-- ============================================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  reviewer_id UUID NOT NULL REFERENCES users(id),
  reviewer_type VARCHAR(20) DEFAULT 'buyer_on_seller', -- buyer_on_seller, seller_on_buyer
  reviewed_id UUID NOT NULL REFERENCES users(id),
  
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(200),
  content TEXT,
  
  dimensions JSONB, -- {"accuracy": 5, "communication": 4, "shipping": 5}
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_reviewed_id (reviewed_id),
  INDEX idx_order_id (order_id),
  UNIQUE(order_id, reviewer_id)
);

-- ============================================================
-- FOLLOWS TABLE (Social Graph)
-- ============================================================
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  followed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id),
  INDEX idx_follower_id (follower_id),
  INDEX idx_following_id (following_id)
);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) DEFAULT 'message', -- new_follower, item_sold, message, review, price_drop
  actor_user_id UUID REFERENCES users(id),
  data JSONB, -- contextual data: listing_id, comment_id, etc.
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read)
);

-- ============================================================
-- MESSAGES TABLE (Private Chat)
-- ============================================================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_conversation_id (conversation_id),
  INDEX idx_sender_id (sender_id),
  INDEX idx_created_at (created_at DESC)
);

-- ============================================================
-- ANALYTICS EVENTS TABLE
-- ============================================================
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  event_type VARCHAR(50) NOT NULL, -- view, search, add_to_cart, checkout, share, save
  listing_id UUID REFERENCES listings(id),
  search_query VARCHAR(500),
  session_id VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_event_type (event_type),
  INDEX idx_timestamp (timestamp DESC)
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================

-- Full-text search on listings
CREATE INDEX idx_listings_search ON listings USING GIN(
  to_tsvector('english', title || ' ' || COALESCE(description, ''))
);

-- JSON containment queries
CREATE INDEX idx_ai_tags ON listings USING GIN(ai_tags);

-- Time-series queries
CREATE INDEX idx_analytics_timestamp ON analytics_events(timestamp DESC);

-- ============================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================

-- Seller with rating summary
CREATE VIEW seller_summary AS
SELECT
  sp.user_id,
  sp.display_name,
  sp.is_verified,
  sp.rating,
  sp.review_count,
  COUNT(DISTINCT l.id) as active_listings_count,
  COUNT(DISTINCT o.id) as total_sales_count,
  COALESCE(SUM(o.price_cents), 0) as total_revenue_cents
FROM seller_profiles sp
LEFT JOIN listings l ON sp.user_id = l.seller_id AND l.status = 'active'
LEFT JOIN orders o ON sp.user_id = o.seller_id AND o.status IN ('paid', 'shipped', 'delivered')
GROUP BY sp.user_id, sp.display_name, sp.is_verified, sp.rating, sp.review_count;

-- ============================================================
-- SAMPLE INSERTS (Test Data)
-- ============================================================

-- Test user
INSERT INTO users (email, password_hash, display_name, role)
VALUES ('test@example.com', '$2a$12$...', 'Test User', 'buyer')
ON CONFLICT (email) DO NOTHING;

-- Create indexes after data load
ANALYZE;
