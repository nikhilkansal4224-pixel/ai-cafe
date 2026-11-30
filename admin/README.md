# Solaris Café - Executive Admin Operations Portal

Standalone executive management console featuring real-time revenue analytics, order status controls, table reservation seating management, inquiry responses, job application review, customer reviews moderation, and newsletter subscriber export.

---

## Directory Architecture

```
admin/
├── frontend/             # Executive admin interface + assets
│   ├── index.html        # Admin management dashboard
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
   - Select your repository and specify the **Root Directory** as `admin`.
2. **Environment Variables**:
   Add the following variables in Vercel Project Settings:
   - `SUPABASE_URL`: `https://your-project.supabase.co`
   - `SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`
3. **Deploy**:
   - Click **Deploy**. Vercel will run `npm run build` (which compiles `env-config.js`) and deploy all routes automatically.
