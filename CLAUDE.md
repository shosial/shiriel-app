# Shiriel app – rules for working in this repo

The product: a native app built with Expo (`mobile/`), with the Express server at the root as its API, for Shiriel Turgeman's own business,
built on the "recruitment app" of the academy (shosial/recruitment-app, which stays untouched and live).
Users get access after paying (Morning payment page → email added to the allowed list), then log in with email + one-time code.

## Must keep
- Hebrew, RTL, Israel time (Asia/Jerusalem), week = Sunday to Saturday. UI text uses general language for women and men (since 28.11.2026: infinitive or plural, not feminine only), simple and conversational.
- Split by area from day one: one routes file per area in `src/routes/`, one schema file per area in `src/db/schema/`
  (`999-lockdown.sql` stays last), one front-end module per area in `public/js/`. Never grow one giant file.
- Security from day one: `/api` closed by default (`src/http/security.js`), cross-site writes get 403,
  every write route has a closed field list (zod), every query is filtered by the session's user,
  RLS on every table, admin sees clients' data only through the privacy layer. Never put secrets or real client data in code, memory or docs.
- `test/routes.json` lists every route. A missing route fails the tests. Add new routes on purpose with `npm run routes:update`.
- Every new route gets tests (security + ownership).
- No inline scripts (CSP `script-src 'self'`). The service worker never caches `/api`.
- Few dependencies, on purpose.

## Commands
- `npm start` / `npm run dev`
- `npm test` (add `TEST_DATABASE_URL=...` to also test the schema; it WIPES that database)
- `npm run migrate`
- `npm run icons` redraws the app icons from the brand

## The app (mobile/)
- Expo (React Native + Expo Router) in `mobile/`, chosen over the PWA. The Express server at the repo root is its API.
- Use the Expo plugin skills (expo-overview → expo-native-ui, expo-router, expo-ui) for all app and design work. Clean Apple HIG look:
  large titles, inset grouped lists, system colors (`src/theme/colors.ts`), SF Symbols (Material on Android/web), dark mode.
- Right to left: `expo-localization` forcesRTL in app.json for native; on the web the root view carries `lang="he" dir="rtl"`.
- `public/` (the first PWA shell) stays until the app's web build replaces it.
- The look ("warm and soft", approved by Shiriel 28.11.2026, made premium 14.12.2026 as direction B "magazine",
  see `docs/premium-design.md`): warm paper background (#f4efe7), warm ink text (#1d1814), cream surfaces, the next step
  on a dark ink card, one terracotta accent (#b9532e) only for progress (current stage, today, next milestone).
  All values live in `src/theme/colors.ts`, with a dark version. Type (`src/theme/type.ts`): headlines and big numerals
  in the Hebrew serif Frank Ruhl Libre, everything you read and tap in Heebo, Poppins for small Latin labels and times
  (files in `mobile/assets/fonts`). Editorial layout, not a dashboard: the logo on the home screen, hairline rules,
  numbered lists, big light numerals, seals for milestones, soft rounded cards and buttons.
  No handwriting font (dropped 28.11.2026: Shiriel found it unprofessional). Names use Heebo medium.
  Avoid the "made with AI" look: no purple, gradients, glow, sparkle icons, confetti, emoji or pastel tiles everywhere.
  No rounded cards or pill buttons (14.12.2026: Shiriel felt they made it look AI): sections sit under a 1.5px ink rule
  with hairlines between rows, radius 2-4, the next step is a full-bleed ink band. Real covers (`mobile/assets/covers`,
  `scripts/make-covers.mjs`) make it feel real.
  Every tab has the top bar (`components/app-header.tsx`: avatar, bell, logo, search). Tabs: בית, ספרייה, המסלול שלי,
  העוזר, העסק שלי (leads, calls, content and money live under העסק שלי). Home: stage bar, the one next step first,
  continue the lesson, streak and money, the next milestone, today's steps 01-05.
  "המסלול שלי" starts from the goal the user writes in their own words (`screens/path-setup.tsx`, `data/path.ts`),
  then the next step, continue learning and the path chapters. Packages lock content by `plan` (`src/data/plans.ts`).
  The app opens with the logo animation (`src/components/intro.tsx`).
  Users are young beginners: encouraging, no jargon.
- Before merging: `cd mobile && npm run typecheck`.
