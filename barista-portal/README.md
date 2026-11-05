# Solaris Café - Barista Command Center

A standalone, self-contained portal designed specifically for baristas behind the coffee bar.

## 🚀 Features

- **Live 3-Stage Order Queue**: Received → Brewing/Steaming → Ready for Pass.
- **Pay at Counter Verification**: Shows Pay at Counter status and order number lookup.
- **Table Arrivals & Bookings**: Real-time reservations synchronized from Supabase.
- **Dial-in Recipe Tracker**: Dose, yield, extraction time, and hopper stock levels.
- **Extraction Diagnostics Stopwatch**: Real-time shot timer with target sweet-spot windows.
- **Web Audio Chimes**: Auditory cues on new orders and status changes.

## 📦 How to Run Locally

```bash
cd barista-portal
npm run dev
# or
npx serve -l 5174 .
```
Access at: http://localhost:5174

## 🌐 Standalone Vercel Deployment

Deploy directly from this directory:
```bash
cd barista-portal
npx vercel --prod
```
Or in the Vercel Dashboard, import the repository and set the **Root Directory** to `barista-portal`.
