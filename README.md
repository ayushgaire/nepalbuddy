# NepalBuddy

A recreation of **nepalbuddy.com** — a Nepal travel-guide platform covering treks, hikes,
safaris, temples, lakes, hotels, agencies, permits and trip planning.

Built with **React + Vite + TypeScript + Tailwind CSS**, with an optional **Supabase**
backend for auth, saved trips and booking requests.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173.

The site runs fully in **guest mode** with no backend — the wishlist is stored in the
browser (localStorage), and sign-in / booking are demo flows.

## Enabling the Supabase backend

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
4. Restart the dev server. Auth, saved-trip sync and booking requests now persist.

## Project structure

```
src/
  components/      Navbar, Footer, cards, hero, modals, resilient image
  context/         Auth + Wishlist providers
  data/            Typed catalog: destinations, activities, hotels, agencies, permits
  lib/             Supabase client, image helpers, utils
  pages/           Home, Explore, Destination detail, Hotels, Agencies,
                   Activities, Permits, Search, Saved, Plan, Auth, 404
```

## Routes

`/` · `/explore` · `/destinations/:slug` · `/agencies` · `/hotels` · `/activities` ·
`/permits` · `/search` · `/saved` · `/plan` · `/auth/login` · `/auth/register`

## Content & imagery notes

- Destination **facts** (region, season, altitude, difficulty) are accurate for the
  well-known routes. Long-tail entries are flagged `needs-detail` where day-by-day
  itineraries and operator-verified permit fees still need filling in — these are
  marked in the UI rather than fabricated.
- **Images** are seeded placeholders (Picsum) layered over themed gradients, so the UI
  looks intentional offline. Swap for licensed Nepal photography before launch.
- **Agency listings** are illustrative examples for layout, not endorsements.
- **Permit fees** change by season and nationality — always confirm current rates.
