# NepalBuddy Design System

Single source of truth for colour, typography, spacing, radius and shadow.
Tokens live in [`tailwind.config.js`](../tailwind.config.js) (`theme.extend`) and
[`src/index.css`](../src/index.css) (component helpers + CSS variables).

**Rule:** use a token class, never a raw hex in markup. If a value you need
doesn't exist as a token, add it to the config first, then use it.

---

## Colour

### Semantic tokens (prefer these)

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#f6f4ef` | Warm page background |
| `canvas` | `#faf8f5` | Lighter warm canvas for inset / section panels |
| `surface` | `#ffffff` | Cards, panels |
| `line` | `#e4e6ec` | Hairline borders |
| `muted` | `#2b2f36` | Secondary / body text (near-black, Max Contrast) |
| `faint` | `#565b63` | Tertiary text / icons |
| `verified` | `#1f7a4d` | Trust / "verified" mark — used sparingly, reserved |

### Brand & accent scales

| Scale | Key values | Use |
| --- | --- | --- |
| `brand` (terracotta) | `500 #c85a2e` · `600 #a8481f` · `700 #88391b` | Primary actions, links, active state. One accent, used rarely. |
| `flagblue` | `DEFAULT/500 #003893` · `600 #002d76` | Nepal-flag blue, structural accent |
| `brass` | `50 #faf5ea` · `300 #d8bc82` · `500 #b08a4f` · `700 #856534` | Temple-bell accents — eyebrows, hairlines, the Dhaka weave band. **Accents only, never surfaces.** |
| `temple` | `DEFAULT/500 #7a1f1f` · `700 #5c1414` | Deep temple red accent |
| `ink` | `DEFAULT #16181c` · ramp `50 → 950` | Neutral text + dark-surface ramp |

Semantic state colours use Tailwind defaults: **`emerald`** for success, **`amber`**
for warnings. (The config uses `extend`, so the full default palette is still available.)

### Colour rules

- Surfaces stay neutral (`paper` / `canvas` / `surface` / `ink` ramp). Colour lives in
  the accent, not the chrome.
- One accent at a time. `brand` marks the primary action; `brass`/`flagblue`/`temple` are
  cultural accents used sparingly.
- Don't convey meaning by colour alone — pair with text or icon.
- Borders are hairlines: `line`, or `ink-900/[0.06–0.15]` for on-dark.

---

## Typography

| Family | Token | Use |
| --- | --- | --- |
| Fraunces (serif) | `font-display`, `font-luxe` | Headings, display |
| Plus Jakarta Sans | `font-sans` | Body, UI (default) |
| Noto Serif Devanagari | `font-deva` | Devanagari script |

Helper classes (in `index.css`):

- `.h-luxe` — Fraunces heading, weight 600, tight leading. Pair with a size utility.
- `.eyebrow-luxe` — small uppercase brass eyebrow (tracked `0.24em`).
- `.eyebrow` — uppercase `brand-500` eyebrow (tracked `0.22em`).

Weights 400–600. Sentence case for copy; uppercase reserved for eyebrows. Numbers that
align should use `tabular-nums`.

---

## Spacing, layout, radius, shadow

- **Container:** `max-w-container` (1200px). Use `.container-px` for the standard page
  gutter (`px-5 sm:px-6 lg:px-8`, centered).
- **Radius tokens:** `rounded-token` (0.75rem) · `rounded-token-lg` (1.25rem) ·
  `rounded-token-xl` (1.75rem) · `rounded-xl2` (1.25rem). Keep component corners on this ramp.
- **Shadows:** `shadow-card` (resting cards) · `shadow-lift` (raised / floating).

### Buttons (component classes in `index.css`)

`.btn-primary` (brand fill) · `.btn-outline` (hairline) · `.btn-ghost` · `.chip`.

---

## Known drift / consolidation backlog

Design-system hygiene is **in progress**. The following are tracked for a deliberate,
visually-reviewed consolidation (they were **not** auto-remapped, because the values differ
from current tokens and changing them would alter pixels):

1. **CSS vars vs Tailwind tokens diverge.** `src/index.css` `:root` still defines the
   pre-"Max Contrast" palette — `--nb-ink #16213b`, `--nb-muted #55607a`, `--nb-faint #9aa3b8`
   — while the Tailwind tokens were darkened (`muted #2b2f36`, `faint #565b63`, `ink #16181c`).
   Components written against the old values hard-code those hexes inline.
2. **Inline hexes remaining** (~67 class-level occurrences), concentrated in
   `components/home/MarketplaceSearch.tsx` and `pages/ConditionsPage.tsx`:
   `#16213b`, `#55607a`, `#9aa3b8` (old text ramp), off-whites `#eceae4` / `#f1efe9`,
   and one-offs `#b4b8c2` / `#7c808b` / `#c2c6d0` / `#8a5a2b`.
3. **SVG / chart raw colours** in `components/trek/ElevationProfile.tsx`
   (`#d83a2c`, `#ff9a8d`, `#b5291b`) and `components/map/NepalMap.tsx` — passed as colour
   strings, not classes; should reference shared constants.
4. **One-off CSS literals:** `.eyebrow-luxe { color: #bd4f28 }` (near `brand`, not a token).

Each should be resolved to a token (or a new token added) with a before/after visual check,
in its own small PR, rather than a blanket find-replace.
