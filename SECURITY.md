# Security Policy

## Supported Versions

Security updates and patches apply to the active production branch and live deployment of **AeroPulse AI**:

| Version / Branch | Status | Supported |
| :--- | :--- | :---: |
| `main` (`v1.0.0` / Vercel Deployment) | Active | Yes |
| Older commits / unmaintained forks | Deprecated | No |

---

## Security Architecture & Controls

AeroPulse AI implements defense-in-depth across the React client perimeter, authentication layer, and Supabase PostgreSQL database (`supabase/schema.sql`):

### 1. Client Perimeter (`src/utils/security.ts`)
- **Input Sanitization (`sanitizeInput`):** Strips `<script>` blocks, `javascript:` URIs, inline event handler attributes (`on*=`), and encodes `<` / `>` characters before persistence or rendering.
- **Client-Side Rate Limiting (`ClientRateLimiter`):** Enforces a sliding-window ceiling of **3 community pollution reports per 60 minutes** on the client perimeter before database submission.

### 2. Authentication & Session Isolation
- **PKCE OAuth & Passwordless OTP:** Authentication via `supabaseService.ts` supports PKCE OAuth (`signInWithOAuth`), email/password (`signInWithPassword`), and one-time Magic Links (`signInWithOtp`).
- **Auto-Provisioned Profiles:** New Supabase users automatically trigger `public.handle_new_user()` on `auth.users` insertion to bind profile ownership directly to `auth.uid()`.

### 3. Supabase PostgreSQL Row-Level Security (`supabase/schema.sql`)
- **Strict Tenant Ownership:** RLS is enabled on all 6 tables (`profiles`, `daily_routines`, `iaq_assessments`, `impact_logs`, `community_reports`, `community_report_votes`). Personal records enforce `auth.uid() = id` or `auth.uid() = user_id`.
- **Anti-Tampering Verification Policy:** The `Anti tampering verification check` policy prevents regular citizens from setting `community_reports.verified = TRUE` unless authenticated with `service_role`.
- **Server-Side Anti-Sybil Rate Limiter:** Trigger `trg_rate_limit_reports` (`rate_limit_community_reports()`) rejects citizen accounts attempting to insert more than 3 community reports within a 1-hour window.
- **Atomic 1-Vote-Per-Citizen Audit:** `community_report_votes` uses a composite `PRIMARY KEY (report_id, user_id)` with RLS `WITH CHECK (auth.uid() = user_id)` and trigger `on_vote_added` (`handle_new_community_vote()`) to prevent duplicate upvote manipulation.
- **Symmetric Encryption Helper:** `pgcrypto` helper `encrypt_household_vulnerabilities()` supports `aes256` encryption (`pgp_sym_encrypt`) for sensitive household health JSON payloads.

### 4. Credential & Deployment Hygiene
- **Anon Key Scope Only:** Only the public Supabase project URL (`VITE_SUPABASE_URL`) and public **Anon Key** (`VITE_SUPABASE_ANON_KEY`) should ever be configured on the frontend. **Never** place a Supabase `service_role` key in `.env`, client code, or the in-app Settings modal.
- **Optional Gemini Key:** If a user enters a `VITE_GEMINI_API_KEY` (or sets one via `SettingsModal.tsx`), it is stored strictly in the browser's `localStorage` (`aeropulse_gemini_key`). For production multi-user deployments with shared AI quota, proxy Gemini requests through a server-side edge function and restrict API key HTTP referrers in Google AI Studio.

---

## Reporting a Vulnerability

If you discover a security vulnerability, RLS bypass, XSS vector, or credential leak in **AeroPulse AI**, please **do not** open a public GitHub issue.

Instead, report it privately using one of these channels:
1. **GitHub Security Advisories (Preferred):** Submit a private vulnerability report at [github.com/Myparadox-creator/AeroPulse/security/advisories/new](https://github.com/Myparadox-creator/AeroPulse/security/advisories/new).
2. **Direct Maintainer Email:** Send details to `adityaranjanwxd@gmail.com` with subject `[SECURITY] AeroPulse AI: <short summary>`.

### What to Include in Your Report
- Description of the vulnerability and potential security impact (e.g., RLS policy bypass, privilege escalation, XSS, rate-limit evasion).
- Step-by-step reproduction instructions, affected file path(s), or proof-of-concept payload.
- Browser / environment details and any suggested remediation if known.

### Disclosure Guidelines
- Allow reasonable time for triage and patching before any public disclosure.
- Only test against your own demo data, local instance, or self-hosted Supabase project — do not access, modify, or degrade other users' data.
