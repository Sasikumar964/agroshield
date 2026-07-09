
# AgroShield — Digital Farm Management Portal

Replace the existing Sasikumar portfolio with **AgroShield**, a farmer-facing biosecurity portal for the Department of Animal Husbandry & Dairying (DoAH&D). Lovable Cloud powers auth + persistent farmer profiles + records logbook. All other sections (Dashboard, Risk, Training, Alerts, Network) use seeded/mock data for the prototype.

## 1. Cleanup
- Delete portfolio code from `src/routes/index.tsx`, `src/assets/hero.jpg`, `src/assets/project-gas.jpg`.
- Reset `src/styles.css` to a fresh AgroShield theme (deep forest green primary, warm earth accents, high-contrast for rural accessibility — large tap targets, no jargon).
- Update root SEO: title "AgroShield — Digital Farm Management Portal", description, og tags.

## 2. Lovable Cloud + Auth
- Enable Lovable Cloud.
- Email/password + Google sign-in on `/auth`.
- `profiles` table linked to `auth.users` (farmer name, farm name, district/state, language preference, farm type, flock/herd size, phone). Auto-created via trigger on signup.
- Onboarding flow: after first signup, redirect to `/onboarding` to complete farm profile.
- `records` table for compliance logbook (entry_type: disinfection/vaccination/mortality/visitor, date, notes, user_id) with RLS scoped to `auth.uid()`.
- Protected app routes under `src/routes/_authenticated/` (integration-managed gate).

## 3. App Shell
- Persistent sidebar nav (collapsible, mini-icon mode for mobile-friendly bottom-nav feel) with: Dashboard, Risk Assessment, Training, Records, Alerts, Network.
- Top bar: language toggle stub (EN / हिं / ಕನ್ನಡ / తెలుగు / தமிழ் — UI only, no i18n wiring), notification bell, profile menu (sign out).

## 4. Routes (all under `_authenticated/`)
1. **`/dashboard`** — Biosecurity score gauge (computed from latest risk assessment + compliance freshness), nearest disease alert card with distance, compliance tracker (last disinfection / vaccination / mortality log dates, with red/yellow/green status pills), quick actions.
2. **`/risk`** — Multi-step form: flock size, visitor traffic/week, vaccination status, nearby outbreak proximity, water source, biosecurity practices. Computes a 0–100 score → Low/Medium/High level + concrete action checklist. Persists last assessment to `risk_assessments` table.
3. **`/training`** — Cards grouped by disease (Avian Influenza, ASF, Newcastle Disease) and practice area. Each card shows progress bar, language badges, "Start module" CTA. Progress stored in `training_progress` table.
4. **`/records`** — Digital compliance logbook. Tabs for entry types; add-entry dialog with form validation (zod); paginated list; CSV-style summary. Backed by `records` table.
5. **`/alerts`** — Geo-tagged disease notification feed with severity tiers (high=red / medium=amber / low=blue). Acknowledge-and-dismiss workflow writes to `alert_acknowledgements` table for traceability. Seeded with mock alerts.
6. **`/network`** — Contact cards for assigned Vet, Extension Worker, Accredited Lab, District Veterinary Officer. Tap-to-call, sample-submission CTA, "Report outbreak" button. Seeded stakeholder data per district.

## 5. Public routes
- `/` — Landing page (about AgroShield, DoAH&D mission, "Sign in / Register" CTA). SEO-friendly.
- `/auth` — Email/password + Google.
- `/onboarding` — Complete farm profile (gated by auth, but outside `_authenticated/` so we can redirect when profile incomplete).

## 6. Design system
- Primary: forest green `oklch(0.42 0.12 150)`; success/safe green, amber warning, red danger — semantic tokens in `styles.css`.
- Typography: Inter / system stack, large base (16-18px), generous line height.
- Components: shadcn Card, Badge, Progress, Tabs, Dialog, Form. Large tap targets (min 48px). Status icons paired with text + color so colorblind-safe.
- Mobile-first responsive; sidebar collapses to bottom-nav style on narrow viewports.

## 7. Technical details
- Server functions in `src/lib/*.functions.ts` for records CRUD, risk-assessment save, alert ack, training progress (using `requireSupabaseAuth`).
- Validation: zod schemas client + server.
- Seed data for alerts, stakeholders, training modules lives in client constants (no admin operations exposed).
- `<Toaster />` from sonner for action feedback.

## Open question
Should I seed a demo farmer account (email/password) so reviewers can log in without signup, or keep signup-only?
