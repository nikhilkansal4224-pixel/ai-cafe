# Solaris Café - Barista Command Center

Standalone live Barista HUD, real-time 3-stage ticket queue (Received &rarr; Brewing &rarr; Ready for Pass), grouphead shot extraction timer, hopper inventory meters, and table seating dispatch.

---

## Directory Architecture

```
barista/
├── frontend/             # Barista HUD interface + assets
│   ├── index.html        # Barista workstation queue board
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
   - Select your repository and specify the **Root Directory** as `barista`.
2. **Environment Variables**:
   Add the following variables in Vercel Project Settings:
   - `SUPABASE_URL`: `https://your-project.supabase.co`
   - `SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`
3. **Deploy**:
   - Click **Deploy**. Vercel will run `npm run build` (which compiles `env-config.js`) and deploy all routes automatically.
