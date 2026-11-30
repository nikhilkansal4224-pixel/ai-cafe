# Solaris Café & Roastery - Barista Command Center

> **Standalone Barista Station & Live Order Queue Console**  
> High-speed barista HUD featuring a 3-stage live Kanban board (Received -> Brewing -> Ready for Pass), Web Audio API chimes, shot extraction diagnostics timer, dial-in parameters, hopper inventory status, and today's table reservation arrivals.

---

## 🚀 How to Run Locally

```bash
cd barista-portal
npx serve -l 5175 .
```
Visit: **http://localhost:5175**

---

## 🌐 Deploy as a Separate Vercel Project

```bash
cd barista-portal
npx vercel --prod
```

Or connect the `barista-portal` directory in the Vercel Dashboard as the Root Directory for a new project.
