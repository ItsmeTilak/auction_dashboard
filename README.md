# MBA ESG Auction Dashboard

A high-impact React/Next.js experience for the MBA ESG Super League auction, featuring live audience visualizations, an auctioneer control room, and compliance tooling—all synchronized via Supabase realtime channels.

## ✨ Key Features

- **Event Home** – Story-driven landing page with hero stats, house owners, and live bulletin.
- **Audience Arena** – Spotlight player stream, available pipeline, sale feed, and house radar on a cinematic blue canvas.
- **Admin Control Room** – Secure console to manage spotlight, record/undo sales, import CSV rosters, reset auctions, and monitor compliance.
- **Shared Data Layer** – React Query + custom context storing players, houses, purse usage, and Supabase broadcast events.
- **Consistent Purse Logic** – Every house operates with a ₹10,00,000 purse end-to-end (UI + logic).

## 🧱 Tech Stack

- **Framework:** Next.js 15 + React 19 + TypeScript
- **Styling:** Tailwind CSS, shadcn/ui, custom design tokens
- **State/Data:** React Query, Context API, Supabase Realtime
- **Forms/Parsing:** React Hook Form, PapaParse (CSV import)
- **Tooling:** ESLint (Next config), Vite-env types for utilities

## 🚀 Getting Started

```bash
npm install
npm run dev
```

- App runs at **http://localhost:3000**
- Audience view: `/audience`
- Admin cockpit: `/admin` (demo credentials shown on-screen)

## 📂 Project Structure

```
src/
 ├─ app/                    # Route-based pages
 ├─ components/             # Reusable UI + domain widgets
 ├─ context/                # Auction data provider + helpers
 ├─ data/                   # Static mock data
 ├─ hooks/                  # Custom hooks
 ├─ integrations/supabase/  # Supabase client
 ├─ lib/                    # Business logic & helpers
 └─ utils/                  # Toast helpers, etc.
```

## 🔐 Supabase

- Client configured in `src/integrations/supabase/client.ts`
- Realtime channel name: `auction-sync`
- Broadcast events drive player imports, stage changes, sales, undo, and resets.

## 🧪 Scripts

- `npm run dev` – Start local server
- `npm run build` – Production build
- `npm run start` – Run built app
- `npm run lint` – ESLint checks

## 📷 Media Notes

- Remote image hosts whitelisted via `next.config.mjs` (Unsplash + Google Drive CDN links).
- Example Drive URL syntax: `https://drive.google.com/uc?export=view&id=<FILE_ID>`

---

Need something else—new routes, Supabase tables, or animations? Let me know!