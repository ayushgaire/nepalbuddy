# NepalBuddy — Phase 1 Report

**Scope:** Audit, Foundation & Core Discovery
**Delivered as:** five small, independently reviewable PRs branched off `main`
**Status:** PRs open for review (none merged without explicit approval)
**Date:** December 2026

---

## 1. Goal of this phase

Phase 1 was not about new features. It was about making NepalBuddy a coherent, honest,
premium foundation to build the rest of the ecosystem on: a real identity (About / Mission /
Contact), a documented design system, a rationalised information architecture, no dead ends,
and a reusable convention for citing where data comes from.

The existing orange brand, the existing routes and pages, and the guest-mode (localStorage)
architecture were all preserved. Nothing was rebuilt.

---

## 2. Research (Phase-1-relevant)

- Leading tourism boards favour **flat architecture** and **streamlined, mobile-first
  navigation** over deep menus (Skift).
- IA should **surface the right information at the moment of need**; "less is more"
  (Destination Think).
- Menu labels should match **how visitors actually search**, not internal org structure
  (Simpleview).
- Destination footers commonly carry **legal + sitemap + ©year**, a **freshness / "verified"
  signal**, and a **corrections / report-an-error** path alongside contact
  (Destination BC, destination.com and peers).
- About pages lead with a short **Vision / Mission** block (Destination Ontario).

These shaped the four-column footer, the compact 7-item nav, the About/Mission page, the
"Report incorrect information" entry points, and the verified-source convention below.

---

## 3. What was preserved (deliberately not touched)

- The orange **`brand`** palette and the full token set in `tailwind.config.js`.
- Every existing route, page and data file (`destinations`, `activities`, `agencies`,
  `hotels`, `events`, `permits`, `arrival`, `travelPrices`, `today`, `starterTrips`, `coords`).
- Guest-mode operation with no backend required; optional Supabase stays optional.
- The home-page composition (Ask hero → What to do today → Find your trip → Just landed →
  Nepal now → Experiences → List your business).

---

## 4. Changes, PR by PR

### PR 1 — About / Mission / Contact + complete footer (`#52`)
- New `/about` page: who we are, mission, responsible tourism, contact, list-your-business,
  report-a-correction. Honest copy only — no fabricated registration, awards or partnerships.
- New honest static pages: `/terms`, `/accessibility`, `/data-sources`.
- Footer rewritten to a four-column IA (Explore / Plan / NepalBuddy / Legal). Every link
  resolves to a real route; sections with no honest target yet were omitted, not faked.

### PR 2 — Design-system hygiene + tokens doc (`#53`)
- Fixed a real bug: `border-gold-500` → `border-brass-500` (`gold` was undefined, so the
  border never rendered).
- Added the `canvas` token; swapped exact-match inline hexes to tokens across ~20 files
  (zero visual change).
- Added `docs/DESIGN-SYSTEM.md` as the single source of truth, documenting the remaining
  value-divergent hex drift as a backlog rather than silently recolouring pixels.

### PR 3 — Navigation & IA alignment (`#54`)
- Resolved the duplicate itinerary entry; reduced the nav to 7 journey-ordered items.
- Lowered the inline-nav breakpoint so all items fit before collapsing to the hamburger.
- Added visible keyboard focus rings and proper mobile-menu ARIA; desktop/mobile parity.

### PR 4 — Dead-end & link audit (`#55`)
- Audited every page: all internal links resolve; filterable pages already have empty states;
  "Soon" search chips and "not published yet" placeholders are honest states (kept).
- New reusable `ReportError` component ("Report incorrect information", prefilled mailto with
  page + item context) on Hotels, Activities, Trek Agencies, Permits and each Destination.
- Fixed the one real dead end: the static "Map coming soon" fallback (destinations without
  coordinates) now links to the interactive Nepal map.

### PR 5 — Verified-source foundation + this report (`#56`)
- New shared convention: `VerifiedSource` type + `formatVerifiedDate` (`src/lib/verified.ts`)
  and two reusable components, `SourceNote` and `VerifiedBadge` (`src/components/SourceNote.tsx`).
- Applied to the Traveller-info surfaces (`/arrival`, `/prices` via `TravelGuidePage`), which
  already carry real official source URLs and a genuine hand-checked date, replacing the
  page's ad-hoc local helpers.
- **Honesty guardrail baked in:** `VerifiedBadge` takes a real verification date only — never a
  live/auto timestamp — and `SourceNote` always links to the authority. The components exist to
  be extended to more data surfaces in later phases.

---

## 5. Routes after Phase 1

Unchanged existing routes plus the four added in PR 1:
`/about`, `/terms`, `/accessibility`, `/data-sources`.

No routes were removed.

---

## 6. Verification

Every PR was verified before opening:

- `npx tsc -b` — clean on all five.
- `npm run build` — clean on all five.
- Browser checks on the changed surfaces (desktop + mobile widths), console clean:
  footer link resolution and hash-scroll (PR 1), token/colour spot-checks (PR 2), nav fit at
  1280/1120/1024/mobile and keyboard focus (PR 3), report-link mailto contents and the map-link
  fix (PR 4), source links + verified badge rendering (PR 5).

There is no automated test/lint CI in this repo (CI is the Vercel preview deploy only), so
verification was manual-but-evidenced per PR. **Adding a typecheck + build CI check is a
recommended early Phase 2 task.**

---

## 7. Known limitations / honest caveats

- **Design-token drift** (~67 value-divergent inline hexes) is documented in
  `docs/DESIGN-SYSTEM.md` but not yet consolidated — deferred to avoid unintended visual change.
- **ESLint is not configured** in the repo; only `tsc` and `vite build` gate quality.
- The verified-source convention is applied to the Traveller-info surfaces only so far; other
  data surfaces still use inline "checked on" copy and can adopt the shared components next.
- PRs 1–5 are stacked conceptually but each branches off `main`; the `/about#report` form only
  exists once PR 1 merges, which is why PR 4's report links use `mailto` (merge-order safe).

---

## 8. Next phase (not started)

Phase 2 — Accommodation / Food / Experiences / Events / Map build-out. Each gets its own
research pass and its own small PRs, reusing this phase's foundation (tokens, nav, report
links, and the `SourceNote` / `VerifiedBadge` convention).

Later: Phase 3 (Nepal Now + Ask Nepal intelligence), Phase 4 (provider dashboard, My Nepal,
itinerary/planner unification), Phase 5 (passport / audio / food trails).
