-- ============================================================================
-- SOLARIS CAFÉ & ROASTERY - SUPABASE POSTGRESQL PRODUCTION SCHEMA
-- ============================================================================
-- Execute this script in the Supabase SQL Editor (Dashboard -> SQL Editor)
-- to initialize all required tables, Row-Level Security (RLS) policies,
-- performance indexes, and seed sample reviews.
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. Table: public.reservations
-- Stores table reservations and barista tasting bookings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    location TEXT NOT NULL,
    seating_area TEXT NOT NULL,
    reservation_date TEXT NOT NULL,
    reservation_time TEXT NOT NULL,
    guests TEXT NOT NULL,
    experience TEXT,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Allow public insert for reservations'
    ) THEN
        CREATE POLICY "Allow public insert for reservations"
        ON public.reservations FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Allow service read for reservations'
    ) THEN
        CREATE POLICY "Allow service read for reservations"
        ON public.reservations FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Allow update for reservations'
    ) THEN
        CREATE POLICY "Allow update for reservations"
        ON public.reservations FOR UPDATE
        TO anon, authenticated
        USING (true)
        WITH CHECK (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_reservations_created_at ON public.reservations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_email ON public.reservations (email);


-- ----------------------------------------------------------------------------
-- 2. Table: public.orders
-- Stores e-commerce orders and cart checkouts
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    shipping_address TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    tax NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL DEFAULT 'Pay at Counter',
    status TEXT NOT NULL DEFAULT 'received',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow public insert for orders'
    ) THEN
        CREATE POLICY "Allow public insert for orders"
        ON public.orders FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow read for orders'
    ) THEN
        CREATE POLICY "Allow read for orders"
        ON public.orders FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow update for orders'
    ) THEN
        CREATE POLICY "Allow update for orders"
        ON public.orders FOR UPDATE
        TO anon, authenticated
        USING (true)
        WITH CHECK (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders (order_number);


-- ----------------------------------------------------------------------------
-- 3. Table: public.contact_messages
-- Stores guest inquiries, wholesale supply proposals, and feedback
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    location TEXT DEFAULT 'General',
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'contact_messages' AND policyname = 'Allow public insert for contact_messages'
    ) THEN
        CREATE POLICY "Allow public insert for contact_messages"
        ON public.contact_messages FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'contact_messages' AND policyname = 'Allow read for contact_messages'
    ) THEN
        CREATE POLICY "Allow read for contact_messages"
        ON public.contact_messages FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages (created_at DESC);


-- ----------------------------------------------------------------------------
-- 4. Table: public.newsletter_subscribers
-- Stores mailing list subscribers
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'newsletter_subscribers' AND policyname = 'Allow public insert for subscribers'
    ) THEN
        CREATE POLICY "Allow public insert for subscribers"
        ON public.newsletter_subscribers FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'newsletter_subscribers' AND policyname = 'Allow read for subscribers'
    ) THEN
        CREATE POLICY "Allow read for subscribers"
        ON public.newsletter_subscribers FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.newsletter_subscribers (email);


-- ----------------------------------------------------------------------------
-- 5. Table: public.reviews
-- Stores customer reviews and ratings displayed live on reviews.html
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    location_or_product TEXT,
    comment TEXT NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'reviews' AND policyname = 'Allow public insert for reviews'
    ) THEN
        CREATE POLICY "Allow public insert for reviews"
        ON public.reviews FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'reviews' AND policyname = 'Allow public read for reviews'
    ) THEN
        CREATE POLICY "Allow public read for reviews"
        ON public.reviews FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews (created_at DESC);


-- ----------------------------------------------------------------------------
-- 6. Table: public.event_inquiries
-- Stores private event and cafe buyout inquiries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.event_inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    organization TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    target_date TEXT,
    event_focus TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.event_inquiries ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'event_inquiries' AND policyname = 'Allow public insert for event_inquiries'
    ) THEN
        CREATE POLICY "Allow public insert for event_inquiries"
        ON public.event_inquiries FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'event_inquiries' AND policyname = 'Allow read for event_inquiries'
    ) THEN
        CREATE POLICY "Allow read for event_inquiries"
        ON public.event_inquiries FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_event_inquiries_created_at ON public.event_inquiries (created_at DESC);


-- ----------------------------------------------------------------------------
-- 7. Table: public.job_applications
-- Stores career applications submitted via careers.html
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    position TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    experience TEXT,
    portfolio_url TEXT,
    why_join TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Allow public insert for job_applications'
    ) THEN
        CREATE POLICY "Allow public insert for job_applications"
        ON public.job_applications FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'job_applications' AND policyname = 'Allow read for job_applications'
    ) THEN
        CREATE POLICY "Allow read for job_applications"
        ON public.job_applications FOR SELECT
        TO anon, authenticated
        USING (true);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_job_applications_created_at ON public.job_applications (created_at DESC);


-- ----------------------------------------------------------------------------
-- Initial Seed Data: Customer Reviews
-- ----------------------------------------------------------------------------
INSERT INTO public.reviews (name, rating, location_or_product, comment, verified)
VALUES
('Elena Rostova', 5, 'SoHo Flagship', 'The Mount Kenya Peaberry pour-over is unforgettable. Bergamot, blackcurrant, and a silky tea finish that lingered for an hour.', true),
('Marcus Sterling', 5, 'Bean Club Subscription', 'Solaris has ruined every other subscription for me. The roast freshness is immaculate — beans arrived 48 hours post-roasting with deep sweetness.', true),
('Sofia Chen', 5, 'Downtown Garden Pavilion', 'A sanctuary in the middle of lower Manhattan. Cortado pulled to perfection and the cardamom knot was warm and caramelized.', true),
('David K.', 5, 'Brooklyn Roastery Lab', 'Attended the Saturday public cupping. Marcus and the team break down extraction and terroir with zero pretentiousness. World-class.', true)
ON CONFLICT DO NOTHING;

