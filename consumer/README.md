# Solaris Café - Consumer Web Experience

Standalone customer-facing artisanal coffee and bakery web experience (22 pages), featuring live table reservations, roasting subscription engine, reviews showcase, and online cart ordering with **Pay at Counter** checkout.

---

## Directory Architecture

```
consumer/
├── frontend/             # 22 customer-facing HTML pages + assets
│   ├── index.html        # Brand flagship homepage
│   ├── menu.html         # Live culinary & drink menu
│   ├── cart.html         # Pay at counter cart & checkout
│   ├── reservations.html # Table booking interface
│   ├── assets/           # CSS, JS, and image assets
│   └── storage-bridge.html # Cross-origin state bridge
├── backend/              # Serverless API routes
│   └── api/
│       └── env.js        # Dynamic Supabase environment resolver
├── build-env.js          # Ingests .env & deployment env vars
├── vercel.json           # Vercel deployment configuration
├── package.json          # Node scripts
├── .env                  # Environment variables
└── .env.example          # Environment template
```

---

## Vercel Deployment Instructions

1. **Import to Vercel**:
   - In your Vercel Dashboard, click **Add New** &rarr; **Project**.
   - Select your repository and specify the **Root Directory** as `consumer` (or leave default).
2. **Environment Variables**:
   Add the following variables in Vercel Project Settings:
   - `SUPABASE_URL`: `https://your-project.supabase.co`
   - `SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`
3. **Deploy**:
   - Click **Deploy**. Vercel will run `npm run build` (which generates `env-config.js`) and deploy all routes automatically.
