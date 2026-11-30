# Solaris Café & Roastery - Complete Suite Monorepo

An artisanal specialty coffee roastery, organic viennoiserie bakery, and culinary cafe suite built with HTML5, vanilla JavaScript, CSS custom properties, and Supabase PostgreSQL integration.

---

## Workspace Architecture

The codebase is split into **3 deployable projects** and **1 common shared library** folder, each structured into `frontend/` and `backend/`:

```
ai-cafe/
├── admin/                    # Executive Operations & Management Console
│   ├── frontend/             # Dashboard UI, KPI bentos, orders table, reservations
│   ├── backend/              # Serverless API routes (api/env.js)
│   ├── build-env.js          # Ingests .env & generates runtime env-config.js
│   ├── vercel.json           # Standalone Vercel deployment config
│   ├── package.json          # Node scripts
│   ├── .env                  # Environment variables
│   └── .env.example          # Environment template
│
├── barista/                  # Live Barista HUD & Order Queue Console
│   ├── frontend/             # Live Kanban queue, shot extraction timer, hopper status
│   ├── backend/              # Serverless API routes (api/env.js)
│   ├── build-env.js          # Ingests .env & generates runtime env-config.js
│   ├── vercel.json           # Standalone Vercel deployment config
│   ├── package.json          # Node scripts
│   ├── .env                  # Environment variables
│   └── .env.example          # Environment template
│
├── consumer/                 # 22-Page Customer Experience & Online Ordering
│   ├── frontend/             # All 22 pages, cart (Pay at Counter), booking, blog
│   ├── backend/              # Serverless API routes (api/env.js)
│   ├── build-env.js          # Ingests .env & generates runtime env-config.js
│   ├── vercel.json           # Standalone Vercel deployment config
│   ├── package.json          # Node scripts
│   ├── .env                  # Environment variables
│   └── .env.example          # Environment template
│
├── common/                   # Shared Libraries & Assets
│   ├── libraries/            # supabase-client.js, portal-sync.js, env-config.js, main.js
│   ├── database/             # supabase_schema.sql (Postgres tables, schema & RLS)
│   ├── bridge/               # storage-bridge.html (Cross-origin state sync bridge)
│   └── README.md             # Documentation for common libraries
│
├── build-all.js              # Monorepo build script
├── vercel.json               # Root unified Vercel deployment config
└── package.json              # Monorepo scripts
```

---

## How to Deploy to Vercel Yourself

You can import each folder as its own standalone project on Vercel:

### 1. Consumer Project
- **Vercel Root Directory**: `consumer`
- **Environment Variables**:
  - `SUPABASE_URL`: `https://your-project.supabase.co`
  - `SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
  - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`

### 2. Barista Project
- **Vercel Root Directory**: `barista`
- **Environment Variables**: Same as above

### 3. Admin Project
- **Vercel Root Directory**: `admin`
- **Environment Variables**: Same as above

---

## Real-Time Cross-Portal State Synchronization
The portals feature a dual-layer synchronization engine (`portal-sync.js` + `storage-bridge.html`):
- When an order is moved through brew stages or marked **"Collect Payment & Complete"** in `barista/`, the change is broadcast across domains in real time.
- The `admin/` portal listens to synchronization events and polls every 2.5 seconds, immediately updating the status badge, revenue analytics, and KPI counters without requiring manual reloads.
