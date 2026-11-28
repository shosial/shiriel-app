# Shiriel app – rules for working in this repo

The product: a native app built with Expo (`mobile/`), with the Express server at the root as its API, for Shiriel Turgeman's own business,
built on the "recruitment app" of the academy (shosial/recruitment-app, which stays untouched and live).
Users get access after paying (Morning payment page → email added to the allowed list), then log in with email + one-time code.

## Must keep
- Hebrew, RTL, Israel time (Asia/Jerusalem), week = Sunday to Saturday. UI text addresses the user in the feminine form, simple and conversational.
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
- The look ("warm and soft", chosen and approved by Shiriel 28.11.2026): warm paper background (#f5f1eb), warm ink
  text (#211c17), cream surfaces, one terracotta accent (#b9532e) used sparingly (the next step, progress, done marks).
  All values live in `src/theme/colors.ts`, with a dark version. Type: Heebo (heavy for headlines) and Poppins for numbers
  and Latin labels (`src/theme/type.ts`, files in `mobile/assets/fonts`). Editorial layout, not a dashboard: the logo on
  the home screen, hairline rules, numbered lists, big light numerals, plain line icons, soft rounded cards and buttons.
  Leads, clients and calls add a soft handwriting (Playpen Sans Hebrew, OFL) for names, notes and statuses.
  Avoid the "made with AI" look: no purple, gradients, glow, sparkle icons, emoji or pastel tiles everywhere.
  Home is "היום שלי": the one next step first (soft terracotta card), then today's steps 01-05 and small wins.
  Users are young beginners: encouraging, no jargon.
- Before merging: `cd mobile && npm run typecheck`.
