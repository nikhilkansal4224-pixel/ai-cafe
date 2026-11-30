# Solaris Café - Common Shared Libraries & Assets

This directory contains shared libraries, database schemas, and synchronization bridges shared across the three Solaris Café projects:
1. **Consumer Facing Site** (`consumer/`)
2. **Barista Command Center** (`barista/`)
3. **Admin Operations Portal** (`admin/`)

---

## Directory Overview

- **`libraries/`**:
  - `supabase-client.js`: Production Supabase PostgreSQL client integration with offline resilience, caching, and health checking.
  - `portal-sync.js`: Real-time cross-origin synchronization engine using BroadcastChannel and cross-domain iframe bridging.
  - `env-config.js`: Runtime client-side environment injector for `window.ENV_SUPABASE_URL` and `window.ENV_SUPABASE_ANON_KEY`.
  - `main.js`: Shared UI interactions, cart state, mobile menu toggles, and toast notification utilities.
- **`database/`**:
  - `supabase_schema.sql`: Complete PostgreSQL schema for tables: `orders`, `reservations`, `reviews`, `contact_messages`, `event_inquiries`, `job_applications`, `newsletter_subscribers`, and row-level security (RLS) policies.
- **`bridge/`**:
  - `storage-bridge.html`: Central cross-origin storage synchronization bridge for multi-domain deployments.

---

## Environment Variables Reference

When deploying any of the 3 projects to Vercel, set these Environment Variables:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```
