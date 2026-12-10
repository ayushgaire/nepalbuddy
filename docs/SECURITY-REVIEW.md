# NepalBuddy — Security Review & Hardening

*Prepared 2026-12-10. Covers five areas: roles, login rules, data-privacy rules, abuse/rate-limiting, and overall protection. Findings come from a direct read of the migrations, the auth code, the edge function and the Vercel config, plus live probes of the production project as an anonymous caller.*

## TL;DR

The backend was already in good shape — RLS is on every table, roles can't be self-escalated, trip sharing uses an unguessable capability token, and inquiry intake is locked to a single validated RPC. I **verified** that against the live project: as an anonymous user, every private table returns zero rows and a direct insert into `inquiries` is rejected by RLS.

The real gaps were at the edges, not in the database policies:

| # | Area | State before | Done in this PR | Needs you (dashboard) |
|---|------|--------------|-----------------|-----------------------|
| 1 | Roles | Strong | — | Run DB advisors |
| 2 | Login rules | App guards good; server policy thin | — | Leaked-password + min-length + MFA + CAPTCHA |
| 3 | Data privacy | Strong (RLS) | Revoke stray anon grants (`0010`) | Restrict redirect URLs |
| 4 | Abuse / "continuous attempts" | Per-email RPC limit only | — | **Enable CAPTCHA + tune auth rate limits** |
| 5 | Overall protection | **No security headers / CSP** | **CSP + full header set** (`vercel.json`) | Review headers on deploy |

Two things ship in this PR (a Content-Security-Policy + security headers, and a defense-in-depth grant migration). The rest are Supabase **dashboard settings I cannot change** — my access token has no write permission on this project — so they're listed as an explicit checklist at the end.

---

## 1. Security roles

**How it works.** Authorization hangs off one column, `profiles.role` (`user` | `admin`), checked by a `SECURITY DEFINER` helper `public.is_admin()` that every admin RLS policy calls. Three guardrails back it up:

- `protect_profile_role` trigger — a non-admin changing their own `role` raises an exception, so no self-escalation.
- `is_admin()` is revoked from `anon` and only executable by `authenticated` (migration `0003`).
- `account_type` (`traveler` | `business`, from `0009`) is **deliberately not** a role. It's self-declared signup metadata and is documented as never granting privileged access on its own.

**Verdict: solid, nothing to fix in code.** This matches the Supabase rule "never use `user_metadata` for authorization" — the code uses the `role` column, not JWT metadata.

**One thing for you:** run the dashboard **Database Advisors** (Security + Performance) and clear any findings. I couldn't run them — the advisor API needs project access my token doesn't have.

---

## 2. Login rules

**Client side (good).** Both auth forms guard against double-submit (`if (busy || !enabled) return`), wrap the call in try/catch/finally so the button never sticks, trim input, and require a password of at least 6 characters.

**Server side is where login policy actually lives**, and most of it is Supabase Auth configuration, not app code. Supabase already hashes passwords (bcrypt) and issues/refreshes JWTs correctly. The gaps are settings that are off by default:

- **Leaked-password protection** (checks new passwords against HaveIBeenPwned) — off by default, should be **on**.
- **Minimum password length** — currently effectively 6; raise to **8+**, ideally with a character-class requirement.
- **MFA (TOTP)** — not enabled. Offer it to all users and **require it for admins**. (Enrollment needs a small amount of app code — tracked as a follow-up below.)
- **Email confirmation** — must stay **on** so unverified emails can't be used to take over an account.

All but MFA are toggles in the dashboard (see the checklist). None of these could be set from here.

---

## 3. Data-privacy rules (how user data stays private)

**RLS is the backbone, and it works.** Every table — `profiles`, `saved_items`, `trips`, `trip_items`, `providers`, `inquiries` — has RLS enabled with ownership-scoped policies that pair `TO authenticated` with an `auth.uid() = user_id` predicate and both `USING` and `WITH CHECK` on updates. I confirmed the effect live:

```
anon → profiles / trips / trip_items / saved_items / inquiries : HTTP 200, []  (RLS filters all rows)
anon → providers : only status='verified' is ever returned
anon → POST /inquiries : HTTP 401, code 42501 (row-level security)
```

**PII handling is sensible.** Inquiry contact details (name, email, phone) are readable only by the submitter or an admin; anonymous submitters get just their reference number back from the RPC. Account deletion runs through the `delete-account` edge function, which verifies the caller's own JWT before deleting only that user; the service-role key stays server-side. Cascades remove the profile, saved items and trips; inquiry rows are kept but de-linked (`user_id` set null).

**Shipped in this PR — `0010_security_hardening.sql` (defense in depth):**
- Revokes the leftover default table privileges Supabase hands the `anon` role on the five private tables. RLS already denies anon, but now the privilege layer denies it too, so a future policy mistake can't silently expose a table. `providers` keeps anon **SELECT only** (for the public verified registry).
- Narrows the `authenticated` UPDATE grant on `profiles` to `full_name` and `avatar_url`, so `id` / `role` / timestamps (and, once `0009` lands, `account_type`) can't even be targeted through the Data API — on top of the existing role-protection trigger.

*This migration must be applied by you (SQL editor or `supabase db push`); I can't write to the project. It's non-destructive, idempotent, and independent of `0009`.*

**Known trade-off (not fixed here):** being a pure client-side SPA, Supabase stores the session token in `localStorage` (the library default). The textbook-stronger option is `HttpOnly` cookies, but that requires a server/SSR layer this app doesn't have. The practical mitigation — a strict CSP and no HTML-injection sinks — is in place (see §5). Worth revisiting if the app ever gains a server.

---

## 4. Abuse & "continuous attempts before permission" (rate-limiting / threat surface)

This is the weakest area today, and it's mostly configuration.

**What exists:** `submit_inquiry()` enforces a same-email limit of 5 submissions per 10 minutes. That's real but narrow — an attacker who varies the email gets around it.

**What's missing, and matters most for repeated/automated attempts:**
- **CAPTCHA** (hCaptcha or Cloudflare Turnstile) on sign-in, sign-up and password reset. This is the direct answer to bots hammering the auth endpoints, and Supabase supports it natively (dashboard + a token on the client call). **Enable it.**
- **Auth rate limits** — Supabase applies default per-IP limits on sign-in/up, OTP and token refresh; review and tighten them in the dashboard.
- **Redirect-URL allowlist** — the app calls `signUp`/`resetPassword` with `redirectTo: window.location.origin`. Make sure Auth → URL Configuration lists only your real production and preview origins, so the email links can't be pointed at an attacker's site.

The capability-token paths are fine: `get_shared_trip` needs an unguessable UUID, so there's nothing to brute-force.

---

## 5. Overall protection (the big one)

**The main finding: the site shipped with no security headers and no Content-Security-Policy.** `vercel.json` only had rewrites and asset caching. That left the app open to clickjacking, MIME-sniffing and — most importantly for an app that keeps its session token in `localStorage` — any injected script phoning home.

**Shipped in this PR — a full header set in `vercel.json`:**
- **Content-Security-Policy** — `default-src 'self'`; scripts from self only (the build emits one hashed module, no inline JS); styles + fonts limited to Google Fonts and Fontshare; `connect-src` limited to self, `*.supabase.co` (+ `wss` for realtime), and the data sources the conditions page uses (open-meteo weather, USGS quakes, Nepal's BIPAD portal, Nepal Rastra Bank forex, nepaldisaster.com); images to self/data/blob plus picsum and the ArcGIS map tiles; `frame-ancestors 'none'`; `object-src 'none'`; `upgrade-insecure-requests`.
- **Strict-Transport-Security** (1 year, includeSubDomains), **X-Content-Type-Options: nosniff**, **X-Frame-Options: DENY**, **Referrer-Policy: strict-origin-when-cross-origin**, **Cross-Origin-Opener-Policy: same-origin**, and a **Permissions-Policy** that disables camera/mic/payment/USB/sensors and allows geolocation only to `self` (the "near me" search needs it).

These headers only take effect on a Vercel deployment, not the local dev server, so they must be checked on the PR's preview deploy (the CSP in particular — if any legitimate resource is blocked there, the allowlist needs one more origin). **Do not merge until the preview has been loaded and its console checked for CSP violations.**

**Smaller item (not changed):** the `delete-account` function sets `Access-Control-Allow-Origin: *`. It's safe because the function requires a valid JWT, but tightening CORS to the known origins is a cheap extra.

---

## Your action checklist (Supabase dashboard — I can't do these)

Project: **NepalBuddy** (`sfyrgvdboarqkjsprhxc`).

- [ ] **Apply migrations** `0009_account_type.sql` (from PR #16) and `0010_security_hardening.sql` (this PR) — SQL editor or `supabase db push`.
- [ ] **Auth → Passwords:** turn on **leaked-password protection**; set **minimum length ≥ 8**; add a character-class requirement.
- [ ] **Auth → Bot and Abuse Protection:** enable **CAPTCHA** (hCaptcha/Turnstile) and add the client token to sign-in/up/reset.
- [ ] **Auth → Rate Limits:** review and tighten sign-in / sign-up / OTP / token-refresh limits.
- [ ] **Auth → Multi-Factor:** enable **TOTP**; plan to require it for admin accounts.
- [ ] **Auth → URL Configuration:** set Site URL and restrict redirect URLs to production + preview only.
- [ ] **Auth → Email:** confirm **"Confirm email"** and secure email-change are **on**; keep JWT expiry short.
- [ ] **Advisors:** run **Security** and **Performance** advisors; clear findings.
- [ ] **Preview check:** load the PR's Vercel preview, open the console, and confirm **no CSP violations** before merging.

## Follow-ups worth a later PR
- MFA enrollment UI (enroll/verify TOTP in the account page; gate admin on it).
- Tighten `delete-account` CORS to known origins.
- If the app gains a server/SSR layer, move the session to `HttpOnly` cookies via `@supabase/ssr`.
