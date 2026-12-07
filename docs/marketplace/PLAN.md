# NepalBuddy Marketplace — Phase 0 Deliverables

**Status:** planning only. No schema, code, credentials, or payments are changed by this document.
**Prepared:** 2026-12-07 · **Branch:** `feat/production-audit` · **Repo:** `ayushgaire/nepalbuddy`

This is the deliverables package the brief requires *before* implementation. It is grounded in a
direct read of the current repository and in sourced external research (see [§12 Sources](#12-sources)).
Where a fact could not be verified it is labelled an **assumption** or a **follow-up**, not stated as fact.

The guiding principle is unchanged from the rest of the project: **nothing fabricated** — no fake
reviews, demand, revenue, discounts, scarcity, licences, or test results. Build a trustworthy,
*small* marketplace that real travelers and real Nepali businesses can use, then scale on evidence.

---

## Contents

1. [Competitor research](#1-competitor-research)
2. [Existing project audit](#2-existing-project-audit)
3. [Prioritized product roadmap](#3-prioritized-product-roadmap)
4. [Recommended user journeys](#4-recommended-user-journeys)
5. [Database architecture & migration plan](#5-database-architecture--migration-plan)
6. [Frontend & backend responsibilities](#6-frontend--backend-responsibilities)
7. [API & data contracts](#7-api--data-contracts)
8. [Security & authorization matrix](#8-security--authorization-matrix)
9. [Business acquisition plan](#9-business-acquisition-plan)
10. [Payment & compliance readiness checklist](#10-payment--compliance-readiness-checklist)
11. [Test plan & acceptance criteria](#11-test-plan--acceptance-criteria)
12. [Sources](#12-sources)

A proposed, sequenced **Phase 1 implementation (small reviewable PRs)** is in
[§3](#3-prioritized-product-roadmap) and [§13](#13-phase-1-implementation-proposal). Nothing there
is built yet; it awaits review and the prerequisites in [§14](#14-open-questions--prerequisites).

---

## 1. Competitor research

### 1.1 Nepgram — the closest analog (studied in depth)

Nepgram (nepgram.com) is a Nepal-specific, bilingual, festival-aware travel **marketplace** — the
single most relevant comparator, because it is attempting exactly what this brief describes. Read:
homepage, `/partner`, `/docs`, `/legal/partner-agreement` (Supply Partner Platform Agreement v2026.11).

- **Positioning:** "Where Nepal goes to travel" — experiences (tours/treks/activities), tickets
  (festivals/concerts/passes), stays, intercity transport & transfers, and self-drive rentals, with a
  "Plan & Explore" discovery layer and a "Deals & Rewards" layer.
- **Three booking modes per listing** (directly relevant to our [§9 booking architecture](#5-database-architecture--migration-plan)):
  - **Contact** — customer messages partner on-platform; **partner takes payment directly**; Nepgram
    disclaims payment/intermediary liability.
  - **Request** — confirmed only on partner acceptance; **24h** response window; unanswered requests
    expire as declined and hurt acceptance rate; customer contact may be withheld until confirmed.
  - **Instant** — auto-confirms against published availability; stale-availability cancellations are a
    "serious performance breach." Nepgram assigns the initial mode and can upgrade/downgrade it.
- **Payments / settlement:** where checkout is enabled, Nepgram collects as the partner's **"collection
  agent"** (not the seller). Methods: **eSewa, Fonepay, connectIPS**, and international cards. Foreign
  cards are charged by **Nepgram USA LLC as merchant of record**, with **Yokura Expeditions Pvt. Ltd.**
  (a licensed Nepali travel agency affiliate) arranging the sale as agent of the provider. **Payouts
  are always in NPR.** **Khalti is not listed.**
- **Revenue model:** no commission % is public — "one clear commission per vertical," shown only in the
  partner dashboard and in writing at registration; per-booking cap where applicable; commission only
  on confirmed bookings; **zero upfront/listing/dormancy fees**; non-exclusive; rate increases capped
  (≤ once/yr, ≥30 days notice; >20%/yr lets the partner exit). Contact-mode leads free ≥12 months.
- **Trust / verification:** partners submit PAN/VAT, company registration, representative ID; Nepgram
  "**may** verify" before or after go-live — **no fixed published standard** behind the "✓ Verified"/
  "vetted" wording. Category annexes add licence/permit/insurance/assumption-of-risk requirements
  (expeditions explicitly acknowledge risk of death).
- **Reviews:** only verified travelers who booked *and used* the service may review; honest negatives
  are not removed; incentivised reviews banned.
- **Localization:** English + Nepali (auto-generated on save, partner-editable), **Bikram Sambat**
  calendar with festival dates, NPR pricing, festival-aware pricing rules. Closed-loop "Nepgram
  Credits/Points" ledger (described as NRB-compliant, FIFO expiry).
- **Tech & legal:** Django/DRF + Postgres + Next.js + React Native; public API + an MCP server;
  entity = Nepgram Technologies Pvt. Ltd. (Chitwan); governed by Nepal law, referencing the
  **E-Commerce Act 2081** and Electronic Transactions Act 2063.

**What NepalBuddy can learn / exploit:**

| Nepgram strength to match | Nepgram gap NepalBuddy can own |
|---|---|
| Low-friction partner terms (no upfront fee, non-exclusive) | "Verified/vetted" is undefined — **we can publish an explicit verification standard** (what was checked, when, against which authority) |
| Three booking modes, clean request flow | Commission is opaque (register to see) — **we can be transparent with Founding Partners** |
| Bilingual + BS calendar + festival hooks | Soft parity + 24-month non-solicitation clauses are partner-unfriendly — **we stay non-exclusive and let partners keep their customers** |
| Collection-agent + affiliate + offshore-MOR payment design (a real, lawful pattern) | Payout-timing wording is inconsistent; data-quality slips on listings — **honesty is already our brand** |

### 1.2 Global platforms (models & economics)

Commission numbers below are *operator-reported ranges*, not rate cards — OTAs negotiate per operator.

- **Booking.com** — hotel-centric; agency + merchant models; commission commonly ~**15%** (higher in
  competitive markets); strong free-cancellation norms; instant confirmation.
- **Airbnb** — stays/experiences; split-fee (host ~3% + guest service fee) or host-only (~14–16%);
  identity/review trust; resolution centre for disputes.
- **GetYourGuide / Viator / Klook** — experiences; **per-operator commission, typically ~20–30%**
  (GetYourGuide moved some suppliers 20%→30% in **July 2025**; one Viator operator reported ~27%;
  Klook reported 15–35%, negotiated at onboarding). **Free cancellation up to 24h** on most inventory;
  **commission only on successful bookings**. Viator is owned by **TripAdvisor** (reviews → bookings).
- **Expedia** — lodging/packages; ~**15–25%**; package/loyalty bundling.
- **TripAdvisor** — reviews + referral/meta; monetises via Viator and sponsored placements.

**Common pattern:** discovery/trust → request/instant booking → commission on confirmed bookings →
free-cancellation window → reviews-from-verified-bookers. NepalBuddy already owns the *discovery +
planning* half (itinerary builder, destination intel, honest directory); the gap is the **two-sided
booking + verified-business** half.

### 1.3 Nepal-specific marketplaces

Nepgram is the clearest direct competitor. International OTAs (Booking, Agoda, GetYourGuide, Viator)
already carry Nepali hotels and treks but are **not** Nepal-first (no BS calendar, no local licence
verification, weak homestay/teahouse coverage, no trip-planning layer). **Follow-up:** a short,
sourced scan of Nepali players beyond Nepgram (e.g. hotel OTAs and trekking-agency aggregators
operating locally) before finalising positioning — not completed here to avoid unverified claims.

### 1.4 Differentiation thesis

NepalBuddy wins by joining **honest discovery + day-by-day planning** (already built) to a
**transparent, verification-first booking marketplace** for Nepal, launching with **referral +
request-to-book (provider-direct payment)** — no fabricated metrics, an explicit verified-badge
standard, bilingual/BS support, and route-based recommendations. We do **not** copy Nepgram's
designs, code, content, or branding.

---

## 2. Existing project audit

**Stack:** React 18 + Vite 5 + TypeScript (strict) + Tailwind v3; React Router 6; Leaflet maps;
framer-motion; `@supabase/supabase-js`. Guest mode works with no Supabase env (wishlist in
localStorage). Live Supabase project `nepalbuddy` (ref `sfyrgvdboarqkjsprhxc`); 6 migrations applied.

### 2.1 What already exists (reuse, don't rebuild)

| Area | Present today | Reuse for marketplace |
|---|---|---|
| **Auth** | Supabase Auth (email+password), email verification, password reset, session mgmt, `delete-account` edge function | ✅ Keep as the single auth system |
| **Identity** | `profiles(id, full_name, avatar_url, role)`; `role ∈ {user, admin}`; `is_admin()` SECURITY DEFINER; signup trigger auto-creates profile; **role-escalation blocked** by `protect_profile_role` trigger | ⚠️ Extend role model (2 → 5 roles) |
| **RLS** | Enabled on every table; helper funcs revoked from API; anon path never calls `is_admin()` (0003); initplan + FK-index optimisation (0006) | ✅ Reuse the exact security style |
| **Directory** | `providers(type, website, phone, licence_no, licence_authority, source_url, verified_at, verified_by, status pending/verified/rejected)`; public reads only `verified` | ✅ Becomes the *public projection* of verified businesses |
| **Requests** | `inquiries(reference NB-YYMMDD-XXXXXX, consent, status new→…→closed, provider_id)`; `submit_inquiry()` RPC (anon-friendly, validation, 5/10min rate limit) | ✅ Pattern/primitive for `booking_requests`; keep as general enquiries |
| **Itinerary** | `trips` + `trip_items` (day_index/position), `share_token`, `get_shared_trip()` capability RPC | ✅ The planning layer bookings attach to |
| **Wishlist** | `saved_items(kind, slug, unique)`, optimistic + rollback + toast | ✅ Extend `kind` to listings |
| **Frontend** | Admin page, auth pages (login/register/forgot/reset), Account, Plan, TripBuilder, Trips, SharedTrip, Saved, Explore, DestinationDetail, Hotels/Activities/Agencies, Permits, Conditions, Privacy, Search | ✅ Reuse shell, routing, design system |
| **Content** | Hotels/Activities/Agencies are **static TS data** (the 44 curated listings) | ⚠️ Add DB-backed listings *alongside* curated content |

### 2.2 What is missing (the marketplace layer — essentially greenfield)

- **Roles:** only `user`/`admin`. No traveler/business_owner/business_staff/support_admin/super_admin;
  no "traveler vs business" signup split; no existing-user→business upgrade path.
- **Business entity:** no `businesses`, `business_members`, `business_verifications`,
  `business_documents`. `providers` is **admin-curated**, not self-serve partner onboarding. No
  `/partner` page. No private storage bucket for documents/licences.
- **Listings as data:** hotels/activities/agencies are static arrays, not business-owned DB rows. No
  `listings`, `listing_categories`, `listing_images`, `listing_variants`, `availability`,
  `pricing_rules`. No business dashboard / listing CRUD.
- **Two-sided booking:** `inquiries` is one-way (traveler → admin triage). No `booking_requests` /
  `bookings` / `booking_status_history` with **business accept/decline/propose-modification** and
  status visible to both parties.
- **Supporting:** no `reviews`, `notifications`, `support_tickets`, `audit_logs`, `referral_events`.
- **Money:** no `commissions`, `payments`, `refunds`, `payouts`, `feature_flags`.
- **Admin depth:** one `AdminPage`; no granular permissions, no reason-required/audited sensitive
  actions, no verification workflow UI beyond provider status.
- **i18n:** no English/Nepali or BS-calendar support.

### 2.3 Reconciling `providers`/static content with the new model

Recommendation: **`businesses` + `listings` become the self-serve source of truth**; the existing
`providers` table and the 44 curated static listings remain the **public directory projection** and a
trustworthy fallback during transition. A verified business can be linked to (or supersede) a provider
row. Public listing reads union "curated" + "verified business-owned" so the site is never empty and
nothing published becomes unverified silently.

---

## 3. Prioritized product roadmap

Mapped to the brief's phases and to what already exists.

- **Phase 1 — foundation (this cycle).** 5-role model + traveler/business signup split +
  existing-user→business upgrade; `/partner` landing; category-specific business application (save &
  resume); verification workflow (Draft→Submitted→Under Review→Approved/Changes/Rejected→Suspended)
  with private document storage and audited admin decisions; business-owned **listings** (start:
  hotels, homestays, adventure activities, tour operators) with public read of approved listings;
  **booking modes 1–2** (external referral with safe redirects; request-to-book with provider-direct
  payment, two-sided status); essential super-admin dashboard; `audit_logs`; `feature_flags`.
- **Phase 2 — depth.** Availability + pricing rules; reviews (verified bookers only); business
  analytics (real metrics only); offers/seasonal/group pricing; traveler↔business messaging;
  booking↔itinerary integration; notifications.
- **Phase 3 — money (compliance-gated).** Approved affiliate booking; marketplace checkout;
  commissions; refunds; reconciliation; payouts/settlement statements; financial audit logs — **only
  after [§10](#10-payment--compliance-readiness-checklist) is satisfied**; behind disabled flags until approved.
- **Phase 4 — scale on demand.** Rewards; advanced personalisation; full EN/NE + BS; mobile apps —
  only where real demand justifies.

"Complete and validate each phase before expanding scope."

---

## 4. Recommended user journeys

1. **Traveler signup (A/B split).** Register → "How would you like to use NepalBuddy?" → *I'm a
   traveler* (default) → email verify → traveler dashboard. No form change can grant admin/business
   rights.
2. **Business application.** *I'm a business owner* (or existing traveler → "Become a partner") →
   choose category → category-specific form (business info, contacts, address, licence/registration
   docs to **private** storage, photos, services) → **save draft / resume** → submit.
3. **Existing traveler → business.** Same account gains a `business_members` row for a new/based
   business; **no duplicate account**; role stays `traveler` + business membership (not admin).
4. **Verification (admin).** Super/support admin reviews → Approve / Request changes / Reject /
   Suspend, **each requiring a reason** written to `audit_logs`; approval sets the business/listing
   publicly visible with an explicit "what we checked" badge (never a safety guarantee).
5. **Request-to-book (two-sided).** Traveler picks listing + dates/participants/needs → `booking_request`
   with unique reference → business notified → **accept / decline / propose modification** → traveler
   sees final terms → **"payment is handled directly by the provider"** disclosed → both track status →
   cancellation + dispute reporting. A submitted form is **never** shown as "confirmed."
6. **External referral.** "Book on official site" → **allow-listed, verified** destination only (no
   open redirect), opened in a new tab, logged as a `referral_event`.

---

## 5. Database architecture & migration plan

Principles: **reuse** compatible tables; additive, reproducible, reversible-where-possible migrations;
**RLS on every table**; apply to a **dev project first**; no destructive change without explicit
authorization. New migrations continue the existing numbering from `0007`.

### 5.1 Role model (migration 0007)

Keep `profiles` but move authorization to explicit grants (avoids a brittle single `role` string and
supports multi-role):

```sql
-- app-wide roles (platform staff + traveler baseline)
create type public.app_role as enum
  ('traveler','support_admin','super_admin');          -- business roles live in business_members

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role    public.app_role not null,
  granted_by uuid references auth.users(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;

-- SECURITY DEFINER checks (mirror existing is_admin() style; never recurse through RLS)
create function public.has_role(r public.app_role) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles ur
                 where ur.user_id = auth.uid() and ur.role = r); $$;
create function public.is_staff() returns boolean   -- support_admin OR super_admin
  language sql stable security definer set search_path = '' as $$ ... $$;
```

- Migrate: every existing `profiles.role='admin'` → `user_roles(super_admin)`; everyone → `traveler`.
- Keep `is_admin()` as a thin alias during transition so existing policies keep working, then retarget.
- **Escalation stays impossible from the client:** `user_roles` is writable only by `super_admin`
  (RLS), never self-grantable; `support_admin ≠ financial/super` powers.

### 5.2 Business & verification (migrations 0008–0009)

```sql
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  category text not null check (category in
    ('hotel','homestay','trekking_agency','guide','tour_operator','activity',
     'transport','vehicle_rental','event','restaurant','wellness')),
  legal_name text not null, display_name text not null,
  pan text, registration_no text, address jsonb, contacts jsonb,
  status text not null default 'draft' check (status in
    ('draft','submitted','under_review','approved','changes_required','rejected','suspended')),
  provider_id uuid references public.providers(id) on delete set null,  -- bridge to public directory
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.business_members (          -- a user's role *within* a business
  business_id uuid references public.businesses(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','staff')),
  primary key (business_id, user_id)
);

create table public.business_verifications (     -- audit trail of each decision
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  from_status text, to_status text not null, reason text, checks jsonb,  -- what was verified
  decided_by uuid references auth.users(id), decided_at timestamptz not null default now()
);

create table public.business_documents (         -- PRIVATE storage object references only
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  kind text not null, storage_path text not null, uploaded_by uuid, created_at timestamptz default now()
);
```

Helper: `is_business_member(b uuid, min text)` (SECURITY DEFINER) → used by every business-scoped RLS
policy so one business can never read another's data.

### 5.3 Listings (migrations 0010–0011)

`listing_categories` (seed), `listings` (business_id FK, category, title, slug, summary, description,
location/geo, base pricing in NPR, **booking_mode** `referral|request`, external_url for referral,
cancellation_policy, status `draft|published|suspended`), `listing_images` (private upload → public on
publish), `listing_variants` (room types / sessions / vehicle classes — category-specific JSONB
`attributes`). Category specifics (room occupancy; trek duration/difficulty/route/permits;
activity age/safety/meeting point; transport capacity/pickup) live in `attributes` + typed validators.
**Availability** and **pricing_rules** are **Phase 2**.

### 5.4 Booking (migration 0012)

```sql
create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,                 -- reuse NB-YYMMDD-XXXXXX generator
  traveler_id uuid references auth.users(id) on delete set null,
  business_id uuid not null references public.businesses(id),
  listing_id uuid references public.listings(id),
  start_date date, end_date date, party_size int check (party_size between 1 and 50),
  requirements text, contact jsonb, consent boolean not null default false,
  status text not null default 'requested' check (status in
    ('requested','accepted','declined','modified','cancelled','expired','completed')),
  final_terms jsonb,                              -- business-proposed terms the traveler confirms
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.booking_status_history (      -- append-only; who/when/why for every transition
  id uuid primary key default gen_random_uuid(),
  booking_request_id uuid references public.booking_requests(id) on delete cascade,
  from_status text, to_status text not null, actor uuid, reason text, at timestamptz default now()
);
```

`bookings` (confirmed, immutable price snapshot) is created only when a flow actually confirms; for
Phase 1 request-to-book, "confirmed" = business accepted **and** traveler confirmed terms. A submitted
request is **never** `accepted` by itself.

### 5.5 Platform tables (migration 0013)

`audit_logs` (actor, action, target, reason, diff, at — append-only, no client delete/update),
`feature_flags` (key, enabled default false, description), `notifications`, `support_tickets`,
`reviews` (Phase 2), `referral_events`.

### 5.6 Money tables — **Phase 3 only, created disabled**

`commissions`, `payments`, `refunds`, `payouts`, `settlement_statements`. Not created until
[§10](#10-payment--compliance-readiness-checklist) passes. No card data ever stored.

---

## 6. Frontend & backend responsibilities

Designed so the two devs work independently against a contract.

- **Backend owns:** migrations, RLS policies, SECURITY DEFINER RPCs, edge functions, storage buckets &
  policies, `generate_typescript_types` output, seed data for the dev project. Never ships the
  service-role key to the client.
- **Frontend owns:** routes/pages, dashboards, forms, states (empty/loading/error/confirmation),
  consuming the generated types + typed Supabase client, redirect allow-listing, a11y/responsive.
- **Shared contract (the seam):** the [§7 API contracts](#7-api--data-contracts) + generated DB types
  are the agreement. FE codes against RPC signatures and table types; BE guarantees them. A change to
  the contract is a reviewed PR that touches the contract doc first.
- **Coordination:** each PR is one vertical slice (migration + RLS + RPC + minimal FE) or a clean
  FE/BE split behind an agreed contract, so neither dev blocks the other.

---

## 7. API & data contracts

Follow the existing `submit_inquiry` pattern: SECURITY DEFINER RPC, explicit grants to
`anon`/`authenticated`, server-side validation + rate limiting, return a reference. Privileged mutations
go through RPCs/edge functions that re-check role server-side.

| RPC / endpoint | Caller | Guarantees |
|---|---|---|
| `apply_as_business(category, legal_name, …)` | authenticated | creates `businesses` (draft) + `business_members(owner)`; never grants app roles |
| `save_business_draft(id, patch)` | owner/staff | partial update while `status='draft'` |
| `submit_business_for_review(id)` | owner | `draft → submitted`; validates required fields/docs |
| `admin_review_business(id, decision, reason, checks)` | staff | writes `business_verifications` + `audit_logs`; sets status; **reason required** |
| `upsert_listing(business_id, …)` | owner/staff | business-scoped; `draft` until published |
| `submit_booking_request(listing_id, dates, party_size, contact, consent)` | anon/auth | creates `booking_requests` (`requested`) + reference; rate-limited |
| `respond_booking(request_id, action, terms, reason)` | business member | `accept/decline/propose`; appends status history |
| `confirm_booking_terms(request_id)` | traveler | traveler accepts proposed terms |
| `cancel_booking(request_id, reason)` | traveler or business | status→`cancelled` + history |
| `report_content(target, reason)` | any | creates a moderation record |
| `get_public_listings(filters)` | anon | returns only `published` + approved-business rows |

Status enums are the source of truth for both sides; the FE renders state from them and must not infer
"confirmed" locally.

---

## 8. Security & authorization matrix

**Roles:** `traveler`, `business_owner`/`business_staff` (via `business_members`), `support_admin`,
`super_admin`. Server-verified only.

| Resource | traveler | business owner/staff | support_admin | super_admin |
|---|---|---|---|---|
| Own profile | RW | RW | RW | RW |
| Other travelers' data | — | — | read (support) | read |
| Own business + listings + its bookings | — | RW (scoped) | read + moderate | RW |
| **Another** business's data | — | **—** | read | RW |
| Verification decisions | — | submit only | **decide (reason)** | decide |
| `user_roles` (grant roles) | — | — | — | **RW only** |
| Financial records (Phase 3) | — | own payouts (read) | **—** | read; **no delete/rewrite** |
| `audit_logs` | — | — | read | read (append-only) |
| `feature_flags` | — | — | read | RW |

**Controls:** RLS on every table with `is_business_member()` / `has_role()` SECURITY DEFINER checks
(no policy recursion, matching 0001/0003). Service-role key **never** client-side; privileged ops via
edge functions/RPCs. Private storage buckets for documents (signed URLs, time-limited). Input
validation + rate limiting on all public RPCs. **Redirect allow-list** for external booking (verified
`external_url` host only). Audit logging for sensitive actions with required reason. Strong auth for
privileged accounts (MFA — follow-up with Supabase Auth capabilities). **No card data stored.**
Tested explicitly in [§11](#11-test-plan--acceptance-criteria): role escalation, cross-business access,
unauthorized admin ops.

---

## 9. Business acquisition plan

**Founding Partner Program — first 50 verified businesses.** Free registration, free profile, free
onboarding support, free initial booking tools, a **3-month zero-commission pilot**, a shareable
business profile + QR code, real business analytics, **non-exclusive**. No upfront charges until
NepalBuddy demonstrates value.

- **Priority categories:** hotels, homestays, adventure activities, tour operators (per brief).
- **Priority geographies:** Kathmandu, Pokhara, Sauraha.
- **Onboarding kit:** one-page value prop, the explicit verification checklist, a "what we show / what
  we don't" honesty statement, the QR/shareable-profile how-to.
- **Outreach templates:** hotels, homestays, trekking companies, activity providers (each: who we are,
  the zero-commission pilot, what we need to verify, time to list).
- **Honesty guardrails:** **never** promise traffic, customer numbers, or revenue NepalBuddy can't
  demonstrate; the pilot is framed as "help us validate demand together," not a guarantee.

---

## 10. Payment & compliance readiness checklist

**Launch with booking modes 1–2 only** (external referral; request-to-book with **provider-direct
payment**). Keep all checkout/payment behind **disabled feature flags** until every box below is
checked. Findings that drive this (sourced, [§12](#12-sources)):

- **Multi-vendor split settlement is not an off-the-shelf feature in Nepal.** No public eSewa/Khalti
  multi-merchant split-payout API was found; **Khalti's merchant terms restrict splitting one sale into
  multiple transactions.** A marketplace that pays several sellers from one checkout needs a direct
  agreement with the provider(s), a licensed payment aggregator, or a **collection-agent + licensed
  travel-agency affiliate + offshore card merchant-of-record** structure (the pattern Nepgram uses).
- **E-Commerce Act 2081 (in force ~April 2025) makes NepalBuddy a regulated "intermediary"** — broad
  definition (facilitating sales, even without a fee), mandatory listing on the Department of Commerce
  portal, a grievance mechanism (commonly cited ~15-day response), and **liability for written
  authenticity commitments**. → The **verified badge must state exactly what was checked** and must not
  imply a safety/quality guarantee.
- **International card acceptance** for a Nepal entity typically requires an offshore MOR and must
  respect **NRB foreign-exchange directives** — confirm before enabling.

**Checklist (all required before Phase 3 payments):** provider agreement(s) / aggregator confirmed ·
marketplace settlement model chosen & lawful · business + tax registration (PAN/VAT, TDS handling) ·
Dept. of Commerce e-commerce registration · refund & cancellation procedures documented · dispute/
grievance process live · NRB forex compliance for international cards · server-side payment
verification · idempotent payment ops · secure webhook handling · reconciliation · price snapshots ·
configurable commission · refunds/chargebacks · payout records & settlement statements · financial
audit logs · failed-transaction recovery. **No customer card details stored. Gross booking value
tracked separately from NepalBuddy revenue.**

---

## 11. Test plan & acceptance criteria

Use a **separate dev Supabase project with synthetic data** — never production credentials or real
customer data. Workflows to test end-to-end:

- Traveler registration + email verification + reset.
- Business registration (each priority category); save-draft & resume.
- Existing traveler → business (no duplicate account).
- Admin approve / request-changes / reject / suspend (reason recorded; audit entry present).
- Listing publication (approved business only; unapproved cannot publish publicly).
- Booking request submit → business accept / decline / propose → traveler confirm → cancel.
- **Authorization:** role-escalation attempts fail; **cross-business data access blocked**;
  unauthorized admin/financial ops blocked.
- External-redirect safety (only allow-listed verified hosts; no open redirect).
- Mobile responsiveness (320/390/iPad/desktop) and accessibility (keyboard, contrast, focus).
- Migration compatibility (apply cleanly on dev; existing data intact; RLS on every new table).

**Acceptance (Phase 1):** every visible control has a real action; no state shows "confirmed" without
a real confirmation; every new table has RLS proven by a negative test; no fabricated data anywhere;
`npm run build` clean; each workflow above demonstrated with its real result. **Failures, limits, and
unimplemented items are documented, not hidden.**

---

## 12. Sources

- Nepgram: homepage, `/partner`, `/docs`, `/legal/partner-agreement` (Supply Partner Platform
  Agreement v2026.11) — fetched 2026-12-07.
- Khalti / eSewa settlement & merchant terms: [Khalti merchant terms](https://khalti.com/info/terms/merchant/),
  [Khalti payment gateway](https://khalti.com/payment-gateway/),
  [eSewa vs Khalti (arjankc.com.np)](https://www.arjankc.com.np/blog/esewa-vs-khalti-payment-gateway-nepal),
  [NRB licensed PSO/PSP list](https://nrb.org.np/psd/licensed-list-of-payment-system-operator-pso-and-payment-service-provider-psp-3).
- E-Commerce Act 2081: [Section 14 — intermediary obligations (nepallaws.com)](https://nepallaws.com/Laws/electronic-commerce-e-commerce-act-2081/chapter-3-obligations-of-parties-involved-in-electronic-commerce/section-14-obligations-of-the-intermediary-practitioner/),
  [Pioneer Law analysis](https://pioneerlaw.com/?p=1346),
  [Kathmandu Post](https://kathmandupost.com/money/2025/03/04/e-commerce-law-passes-25-years-after-online-business-began).
- OTA commission/cancellation: [Arival — GetYourGuide 20%→30% (Jul 2025)](https://arival.travel/article/getyourguide-commission-increasing-for-some-operators),
  [OTA supplier commission rates (dmcquote.com)](https://dmcquote.com/guides/ota-supplier-commission-rates),
  [Viator cancellation policies](https://partnerresources.viator.com/travel-commerce/merchant/cancellation-policies/).

*Secondary/blog sources are labelled as such above; verify the exact figures and the split-settlement
and forex rules directly with the providers, NRB, and the Department of Commerce before Phase 3.*

---

## 13. Phase 1 implementation proposal (small, reviewable PRs)

Not built yet. Proposed order, each a reviewable slice with migration + RLS + tests:

1. **Role model + signup A/B.** Migration 0007 (`app_role`, `user_roles`, `has_role`/`is_staff`,
   backfill); `RegisterPage` "traveler vs business" choice; `AuthContext` exposes roles.
2. **Businesses + membership + `/partner`.** Migrations 0008–0009; `/partner` landing;
   category-specific application with save/resume; private `business-documents` storage bucket.
3. **Verification workflow + admin.** `business_verifications`, `audit_logs`, `feature_flags`;
   admin review UI (approve/changes/reject/suspend, reason required); public projection of approved
   businesses via `providers`.
4. **Listings (business-owned).** Migrations 0010–0011; business dashboard listing CRUD;
   `get_public_listings`; public pages read approved listings alongside curated content.
5. **Request-to-book (two-sided) + notifications.** Migration 0012–0013; `submit_booking_request` /
   `respond_booking` / `confirm_booking_terms` / `cancel_booking`; traveler + business booking views;
   external-referral allow-list.

Each PR: dev project first → migration + RLS + negative tests → minimal FE → `npm run build` →
documented results. No destructive DB change, no payment activation, no production credential use.

---

## 14. Open questions / prerequisites

1. **Dev Supabase project** — is there one, or should Phase 1 start by creating a separate dev project
   with synthetic data? (Required before any migration.)
2. **Legal entity** for E-Commerce Act registration and future payments — who is the operating entity?
3. **Phase 1 role scope** — launch with `business_staff` too, or `business_owner` only first?
4. **Business categories at launch** — confirm hotels + homestays + adventure activities + tour
   operators as the Phase 1 set (brief's priority), others later.
5. **`providers` vs `businesses`** — confirm the projection approach in [§2.3](#23-reconciling-providersstatic-content-with-the-new-model).
