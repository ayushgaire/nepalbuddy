# NepalBuddy — Discovery & Direction

*Research, product strategy and design direction for the redesign. Phase 1 of the program: no code changes. Prepared 2026-12-09.*

---

## 0. How to read this

This is the research-and-direction phase the brief asked for ("do not immediately start coding"). It ends with a **recommended direction** and a **phased build plan**, each build phase sized to one working session. Nothing here has been built yet. Backend changes are listed separately in §11 so they can be coordinated with the backend owner, not applied silently.

Claims from outside research are cited. Claims about NepalBuddy itself come from a direct read of the current codebase this session (React 18 + Vite SPA, Supabase backend, data in `src/data`, RLS-secured — see the security review already merged in PR #13).

---

## 1. Executive summary — the one bet

Every serious travel product now has an AI planner. The research shows they share one fatal weakness: **they make things up.** A Greetwell survey found 1 in 6 AI-using travelers were recommended a place, tour or activity that *did not exist*; a study of 356 AI itineraries found scheduling errors in ~90% of them; travelers who got burned were **4× more likely to distrust** the tool afterwards ([stacker/Greetwell](https://stacker.com/stories/travel/survey-ai-hallucinated-travel-destinations-1-6-users), [Afar](https://www.afar.com/magazine/the-most-common-mistakes-ai-makes-when-planning-travel)). Yet 58% of US travelers use AI to plan trips anyway ([Phocuswright via Afar](https://www.afar.com/magazine/the-most-common-mistakes-ai-makes-when-planning-travel)).

That gap — **high usage, collapsing trust** — is NepalBuddy's opening.

> **The bet: NepalBuddy becomes the AI travel companion that only tells the truth about one country.** Every answer is composed *only* from NepalBuddy's own verified catalog, every fact carries a "last verified" date, and when there's no verified answer it says so instead of inventing one. Depth on Nepal beats breadth on everywhere. Trust is the moat, and it's a moat the global generalists structurally cannot cross.

This reframes the whole redesign. We are not building "a nicer travel planner." We are building the most *trustworthy* way to discover Nepal, and the UI exists to make that trust visible.

---

## 2. Current-site audit

### What's genuinely strong (keep)
- **Real, structured data.** `src/data` holds curated destinations, hotels, activities with regions, categories, difficulty, seasons — not scraped junk. The whole AI strategy below depends on this already existing.
- **An honesty architecture already in the DB.** Providers are hidden until an admin marks them `verified`, with `source_url` + `verified_at`. This is exactly the pattern §1 needs — it just isn't surfaced in the UI yet.
- **A working trip planner** (`/trips`, itinerary builder, share tokens), **account sync**, **permits page**, and a **"Nepal Now" conditions page** already exist.
- **Secure backend** (RLS on all tables, no secret leakage — PR #13).
- **Good SEO foundations** (per-page JSON-LD, OG images, sitemap — PR #11).

### What's weak (fix)
1. **The hero tries to do five things at once.** Rotating photo carousel + prayer-flag strand + marketplace search + featured filmstrip + mobile grid. The user's next action is not obvious in 5 seconds. (This is the brief's own complaint, and it's correct.)
2. **Discovery is fragmented.** Search, Explore, Activities, Hotels, Agencies, Conditions, Permits are separate silos. A traveler asking "3 relaxed days near Pokhara under NPR 10k" has nowhere to ask it — they must manually cross-reference pages.
3. **Mobile is card-after-card.** Long full-width stacks force endless scroll (the brief flags this; confirmed in the layouts).
4. **The homepage is section-heavy.** Multiple "browse these cards" rows with similar rhythm; hierarchy is flat.
5. **Verification is invisible.** The DB knows what's verified and when; the UI never shows it. The single biggest trust asset is hidden.

### Already cleaned this session
Dead `/concepts` design-scratch page removed (PR #14); inquiry intake hardened (PR #13). So the cleanup in §9 starts from a slightly leaner base.

---

## 3. Market scan (what to borrow, what to avoid)

| Product | The strong idea to adapt | The weakness to avoid |
|---|---|---|
| **Mindtrip** | Conversational AI paired with a **visual workspace** — map, places, day-by-day, collections — not paragraphs ([mindtrip](https://mindtrip.ai/what-mindtrip-does)). | Weak on multi-constraint queries (hotels *near transit* AND *~$400* returned one-or-the-other). Breadth dilutes accuracy. |
| **Wanderlog** | Itinerary org, collaboration, **offline access** — all genuinely loved ([Trustpilot](https://trustpilot.com/review/wanderlog.com)). | Accuracy complaints ("AI nonsense website"), lost plans. Organization without trust. |
| **Booking.com / Expedia** | "**Vibe Check-In**" — travelers increasingly start from *how they want to feel*, not where ([Expedia](https://www.expedia.co.uk/travel-trends-unpack-24/vibe-check), [Hospitality Net](https://www.hospitalitynet.org/news/4135557/vibe-check-in-and-the-psychology-of-choosing-feelings-over-destination)). | Inventory-first pressure; everything bends to what's bookable. |
| **Landfolk (Daisy)** | **Semantic/vibe search** — "waking up here" returns matching scenes, not keyword matches. | Narrow to one property type. |
| **Atlas Obscura** | "**Hidden** / off-the-beaten-path" as a first-class identity, not a footnote. | Editorial-heavy, weak on planning/logistics. |

**Design patterns that recur** ([unicornplatform](https://unicornplatform.com/blog/travel-website-design-in-2026/), [DesignRush](https://www.designrush.com/best-designs/websites/travel)): a hero carries **one specific experience promise + one planning cue + one visible action**; full-bleed authentic photography; **trust signals near the top**; speed and clarity over decoration; mobile-first.

**The emerging consensus the generalists haven't executed on:** intent-first discovery ("the death of the travel search box" — [HackerNoon](https://hackernoon.com/the-death-of-the-travel-search-box)) grounded in *verified* data (Atmos checks every rec against Maps before showing it — [semantic search research](https://www.phocuswire.com/ai-visual-search-reshaping-travel-discovery)). That is precisely §1.

---

## 4. Nepal-specific intent (grounds features + SEO)

What people actually research before a Nepal trip ([Rough Guides](https://www.roughguides.com/articles/how-to-plan-a-trip-to-nepal/), [CleverHiker](https://www.cleverhiker.com/blog/trekking-in-nepal-a-comprehensive-guide)):
- **Best time:** spring & autumn are peak; rain-shadow areas (Mustang, Dolpo) are the monsoon answer. → *Seasonal intelligence is a real, searched need.*
- **Permits:** TIMS, ACAP, Sagarmatha, Langtang, restricted-area permits, each with specific NPR costs and changing independent-trekking rules. → *NepalBuddy already has `/permits`; make it the canonical, dated source.*
- **Budget:** travelers think in day-rate tiers (budget $25–40 / standard $40–70 / luxury $100+). → *Budget Explorer maps directly onto this mental model.*
- **Itineraries:** Langtang for 2 weeks, Kathmandu Valley + trek, Annapurna + Chitwan. → *Pre-built verified itineraries beat blank-page planning.*

Every one of these is a verified-data play, not a generation play. That's the whole point.

---

## 5. Product opportunities — prioritized

Scored on uniqueness, demand (from §4), build complexity, data availability *today*, and ongoing maintenance. Honest verdicts.

| Idea | Unique | Demand | Complexity | Data today | Verdict |
|---|---|---|---|---|---|
| **Ask Nepal** (grounded AI discovery) | ★★★★★ | ★★★★★ | High | ✅ catalog exists | **Build — the flagship.** Phased so AI is last. |
| **Seasonal Intelligence** | ★★★★ | ★★★★★ | Low | ✅ seasons in data | **Build early — cheap, high-intent, SEO gold.** |
| **Budget Explorer** | ★★★★ | ★★★★ | Low | ⚠️ need day-rate fields | **Build — fits the mental model; small data add.** |
| **Hidden Nepal** | ★★★★ | ★★★ | Low | ✅ tag existing data | **Build — strong identity, near-free.** |
| **Travel by Mood** | ★★★ | ★★★ | Medium | ⚠️ need mood tags | **Build as an *entry mode* into Ask Nepal, not a separate page.** |
| **Nepal Now** (live events) | ★★★★ | ★★★★ | Medium | ❌ no events source | **Build only with a verified, admin-curated events table.** Never auto-scrape. |
| **Smart Travel Map** | ★★★ | ★★★ | Medium | ✅ has coords + leaflet | **Build as the discovery surface for the above, not a standalone gimmick.** |

**Cut / defer (say no):**
- **Live hotel availability & pricing.** We have no booking inventory; faking it is the exact trust-killer in §1. Keep "enquire / direct book" links to verified operators instead.
- **Restaurant recommendations at scale.** The single most-complained-about AI feature (Wanderlog, Mindtrip both burned here). Only surface verified local food as part of "Local Experiences," dated.
- **A floating bottom-right chatbot.** The brief rejects it and it's right — it signals "bolted-on AI," the opposite of the bet.
- **Social feed / UGC reviews.** Cold-start problem, moderation cost, no differentiation.

---

## 6. The AI discovery engine — honest feasibility

The flagship, but the riskiest and most expensive. Design it so trust and cost are controlled from day one.

### Architecture: RAG strictly over verified data
```
user query ("3 calm days near Pokhara under NPR 10k")
   │
   ▼
[Edge Function: ai-discover]   ← API key lives here, NEVER in the browser
   │  1. parse intent → structured filters (region, days, budget, mood, season)
   │  2. hybrid retrieval over NepalBuddy catalog:
   │        keyword + semantic (pgvector) + structured WHERE filters
   │  3. retrieve ONLY verified rows (destinations/hotels/activities/providers)
   │  4. LLM composes an answer using ONLY the retrieved rows + their IDs
   │  5. attach source + verified_at to every fact; refuse if nothing matches
   ▼
visual result board: map pins + destination cards + est. cost + season fit
```

### The non-negotiable rules (this is the product)
- The model **may not emit** a price, opening hour, availability, event, road/trail status or emergency fact that is not in a retrieved row.
- **No verified match → "We don't have a verified answer for that yet,"** not a guess. (This single behavior is the differentiator the generalists won't copy — they're optimized for always answering.)
- Every surfaced fact shows **"Verified · <date>"**.

### Cost / latency / security — the real numbers
- **Embeddings:** one-time + on content change; pennies. Store in `pgvector` in the existing Supabase Postgres (no new infra).
- **Per query:** one LLM compose call. Retrieval does the heavy lifting, so a **small/cheap model** suffices — keep spend low and predictable. **Cache** common queries (permits, best-time, top treks) — most traffic is a long tail of the same questions.
- **Latency:** ~1–3s with streaming; acceptable, and the visual board can render retrieved cards *before* the prose.
- **Security:** key server-side only (edge function); per-IP rate limit; strip/388 prompt-injection in free text; never pass user text into SQL (parameterized retrieval only). Aligns with the hardening already done in PR #13.
- **Maintainability:** the engine is only as good as the catalog. The honesty burden is **content ops** (keeping `verified_at` fresh), not model tuning. Budget for that, not for prompt-wrangling.

### De-risking MVP ladder (each rung shippable on its own)
1. **Hybrid structured + keyword search** with the visual result board — *no LLM yet.* Nails the UX, zero AI cost/hallucination.
2. **Semantic layer** (pgvector) so "calm," "off-grid," "spiritual" work.
3. **LLM compose** on top, grounded + cited. Ship behind a flag; measure refusal rate and cost before full rollout.

Rung 1 alone already beats the current fragmented search. We don't need to bet the redesign on an LLM working perfectly.

---

## 7. Five hero concepts

Developed against frontend-design principles: one primary action, minimal text, authentic photography, selective brand orange, no generic AI gradients/badges/floating cards.

**Concept A — "Ask Nepal."** The hero *is* one calm, oversized natural-language prompt over a single full-bleed authentic photo. Example chips are real, runnable queries ("3 days from Pokhara · under NPR 10k", "where's dry in monsoon?"). Submitting renders the visual result board, not a paragraph.
*Communicates in 5s:* "ask me anything about Nepal and get a real answer." Highest differentiation; depends on §6 (but MVP rung 1 is enough to launch it). One action.

**Concept B — "The Living Map."** A stylized map of Nepal is the hero; regions carry what's discoverable. Tap a region → preview. CTA: "Explore the map."
*Differentiates hard* (no major competitor leads with a map; we already ship leaflet). Risk: map perf + mobile interaction; weaker at expressing the trust story.

**Concept C — "Nepal, right now."** Leads with the honest live state: season window, weather, what's verified-happening this week, trail status — one dated "state of Nepal today." Uses existing `/conditions` data.
*Owns the trust positioning* immediately. Risk: thin if live data is sparse; more a *band* than a whole hero.

**Concept D — "Travel by feeling."** Replaces "where" with "how do you want to feel" — Peaceful / Adventurous / Spiritual / Off-grid / Cultural. Pick → a curated verified set.
*On-trend* (§3 vibe-discovery). Risk: gimmicky if curation is shallow; needs mood tags.

**Concept E — "One promise, one photo."** Radical restraint: one stunning full-bleed image, one specific promise ("Everything for your Nepal trip, from landing to leaving"), one search, generous space, premium type. No carousel, no flags, no cards.
*Lowest risk, highest polish, least differentiated alone.*

### Recommendation — a hybrid, built on E's restraint
> **Lead with Concept A (Ask Nepal) rendered with Concept E's discipline, and a slim Concept C "right now" strip beneath it.** Make Concept B (map) the dedicated **Smart Map** discovery page, and fold Concept D (mood) in as *entry chips* on the Ask bar — not separate heroes.

Why this wins: it gives **one** obvious primary action (ask), it makes the result *visual and verified* (the trust story, shown not told), it stays restrained, and — crucially — **it's buildable in phases**. Day one it can be hybrid search (rung 1); the AI deepens it later without redesigning the hero. The prayer-flag strand and rotating filmstrip come **out** of the hero; a single authentic photo stays. (Prayer flags can return as a quiet brand motif elsewhere, not as hero clutter.)

---

## 8. Design-system direction

Keep the existing brand bones (orange `#C85A2E`, ink `#16213b`, warm paper `#f6f4ef`, Nepal blue as accent) but formalize them so the site reads as one system:
- **Tokens:** lock the palette, type scale (Clash Display display / Plus Jakarta Sans text — already loaded), spacing, radius, elevation into named tokens; stop one-off inline styles.
- **Restraint rules:** selective orange (actions + verification marks only); authentic photography over illustration; no decorative gradients/badges/emoji; motion only on user action.
- **One trust primitive:** a reusable **"Verified · date"** chip used everywhere a fact appears. This is the system's signature component — it *is* the brand.
- **Compact collections:** a horizontal snap-scroll "discovery rail" to replace endless mobile card stacks.

(Design-system work should run through the `design-system` / `ui-ux-pro-max` / `web-design-guidelines` skills when we build it.)

---

## 9. Cleanup priorities

1. **Collapse the hero** to the §7 recommendation.
2. **Unify discovery:** Search + Explore + category pages behind the Ask bar + the result board + Smart Map. Keep category landing pages for SEO, but stop making users silo-hop.
3. **Mobile:** replace full-width card stacks with discovery rails + responsive grids + progressive disclosure.
4. **Thin the homepage:** fewer, more intentional sections with real hierarchy (hero → ask/discover → right-now → curated themes → plan).
5. **Surface verification** everywhere (the chip).
6. Continue dead-code / duplicate-section removal (started PR #13/#14).

---

## 10. SEO plan

Foundations exist (JSON-LD, OG, sitemap — PR #11). Build on real intent (§4):
- **Dated, canonical answer pages** for the high-intent questions: permits & costs, best time by region, budget tiers, monsoon-safe destinations, signature itineraries. Add **FAQ structured data** to each.
- **Per-destination & per-itinerary pages** that are genuinely useful (not mass AI content — the brief and §1 both forbid that).
- **Event structured data** for Nepal Now (only verified events).
- Keep Core Web Vitals green (vendor chunking already done — PR #11); the Ask board must stream, not block paint.
- Ensure Google Search Console compatibility (sitemap already references; verify property on launch).

---

## 11. Backend changes required (coordinate — do NOT apply silently)

Per brief §8. All additive and non-destructive; hand to the backend owner:
1. **Enable `pgvector`**; add an `embeddings` table/column for catalog items (semantic search, rung 2).
2. **`events` table** for Nepal Now — mirror the providers honesty pattern (`status`, `source_url`, `verified_at`, admin-curated; RLS: public reads verified only). Only if we commit to Nepal Now.
3. **Optional day-rate / mood tag fields** on destinations/activities for Budget Explorer and mood entry.
4. **New edge function `ai-discover`** — server-side LLM proxy; model API key in function env, **never** in the frontend; per-IP rate limit; grounding enforced server-side.
5. No changes to auth, existing tables' contracts, or env for the frontend beyond the public anon key. The service-role key stays only in edge functions.

---

## 12. Phased build plan (one session each)

1. **Design system + hero** — tokens, the Verified chip, the collapsed "Ask Nepal + right-now" hero (hybrid search rung 1, no LLM yet). *Shippable, high-impact, low-risk.*
2. **Unified discovery & result board** — the visual board, Smart Map page, mood entry chips; retire the fragmented search.
3. **Seasonal Intelligence + Budget Explorer + Hidden Nepal** — the cheap, high-intent, verified-data features.
4. **AI compose (rung 2–3)** — pgvector semantic layer, then the grounded LLM behind a flag; measure refusal rate + cost. Needs backend §11.1/§11.4 first.
5. **Nepal Now** — only if the verified `events` table (§11.2) is committed.
6. **SEO answer pages + full QA** — dated intent pages, FAQ/event schema, cross-device testing (agent-browser / playwright / webapp-testing), accessibility, performance.

Each phase is independently valuable and independently reviewable. We can stop after any phase with a coherent product.

---

## 13. Rejected ideas & why
- **Breadth beyond Nepal** — kills the trust moat; the generalists already own breadth.
- **Faked availability/pricing/events** — the precise behavior that destroys trust (§1).
- **Bottom-right chatbot** — signals bolted-on AI.
- **Mass AI-generated SEO pages** — brief-forbidden and reputationally toxic.
- **Social/UGC feed** — cold-start + moderation cost, no edge.
- **Mood as a standalone hero** — stronger as an entry into unified discovery.

## 14. Limitations of this document
- Competitor/market claims are from web research dated ~2026 and from affiliate-tinged sources where noted; treat specific figures as directional, not gospel.
- Cost/latency estimates for the AI engine are qualitative — they need a real spike with the chosen model and live retrieval before committing to a budget.
- The 5-second comprehension claim for each hero concept needs validation with real users (even 5 informal tests would sharpen the pick).
- No user research with actual NepalBuddy visitors was available; the opportunity scoring uses market proxies + search intent, not this product's own analytics. If analytics exist, re-weight §5 against them.

---

*Skills applied in this phase: web/deep research for §3–4, competitor framing for §3, frontend-design principles for §7–8. Build phases should invoke the design, Supabase, SEO and testing skills named in the brief as each is reached.*
