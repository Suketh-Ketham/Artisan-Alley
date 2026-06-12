# Artisan Alley | Curator Artisan & Handicraft Marketplace

AuraCraft is a premium, high-fidelity **MERN Stack** (MongoDB, Express, React, Node.js) web application designed for independent studio artisans to showcase and sell their craft directly to dedicated collectors. The application features elegant parallax visual storytelling, HSL-themed earth palettes, and robust customer-to-artisan interactive messaging tools.

---

## Key High-Fidelity Features

1. **Artisan Studio Catalog (Shop)**: A fully responsive grid system with multi-parameter side refinement filters (categories, price boundary ranges, minimum customer ratings, customizable commissions, and live text search).
2. **Dynamic Product Space**: Multi-image sliders, detailed craft specifications, material compositions, direct commissions drawer, average stars calculation, and chronologically sorted review boards.
3. **Threaded Messaging & Custom Request System**: Collectors can submit custom order specifications directly from any product page. This initializes a live chat thread inside the respective user dashboards.
4. **Artisan Performance Hub**: Features premium, interactive charts powered by **Recharts** detailing monthly gross revenue growth and category-sales breakdowns, a comprehensive inventory listing controller (CRUD), and shipping status managers.
5. **Interactive simulated Checkout**: A gorgeous, multi-step checkout simulation with shipping details forms, credit card swipe layout interfaces, and confettied order reference generations.

---

## System Folder Directory

- `/backend` - Express API, Mongoose Models, REST routes, JWT middlewares, database seed files, and self-testing scripts.
- `/frontend` - React 18 SPA compiled using Vite, Tailwind CSS, outfit typography, Context API state controllers, and interactive pages.

---

## Quick-Start Installation Guide

### Prerequisite
Ensure you have **Node.js** (v18+) and **MongoDB** installed and running locally.

### Step 1: Database Seeding
To populate your local MongoDB instance with beautiful mock artisans, collectors, curated listings, and sample reviews:
1. Open a terminal in `/backend`
2. Run the seed script:
   ```bash
   node seed.js
   ```
*(You will see immediate confirmation of inserted mock data in your terminal).*

### Step 2: Start Express Server
1. In `/backend`, copy `.env.example` to `.env` if not already created.
2. Spin up the development server:
   ```bash
   npm run dev
   ```
The Express server boots on `http://localhost:5000` with active CORS headers.

### Step 3: Start React App
1. Open a new terminal in `/frontend`
2. Launch the Vite development server:
   ```bash
   npm run dev
   ```
The frontend starts on `http://localhost:3000`. Open your browser and start exploring AuraCraft!

---

## Seeding Accounts for Quick Testing

You can use these pre-loaded accounts in the Sign In interface to experience both sides of the platform:

| Role | Email | Password | Platform Access |
| :--- | :--- | :--- | :--- |
| **Studio Artisan** | `clara@auracraft.com` | `password123` | Upload new crafts, view Recharts sales stats, reply to custom commissions, ship pending orders. |
| **Master Woodcarver** | `hiroshi@auracraft.com` | `password123` | Experience Kyoto woodwork branding. |
| **Collector Buyer** | `sid@gmail.com` | `password123` | Place simulated checkout orders, write product reviews, chat with artisans. |

---

## Self-Testing Capabilities

The backend includes a pre-configured integration verification script to check Express routing, helmet headers, and port listen status.
Run this script inside `/backend`:
```bash
node test-api.js
```
