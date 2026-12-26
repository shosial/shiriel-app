# Shiriel app – rules for working in this repo

The product: a native app built with Expo (`mobile/`), with the Express server at the root as its API, for Shiriel Turgeman's own business,
built on the "recruitment app" of the academy (shosial/recruitment-app, which stays untouched and live).
Users get access after paying (Morning payment page → email added to the allowed list), then log in with email + one-time code.

## Must keep
- Hebrew, RTL, Israel time (Asia/Jerusalem), week = Sunday to Saturday. UI text speaks to ONE person, simple and conversational, in the form the user chose (26.12.2026): feminine, masculine, or "בלי הבדל", the default, in words that fit women and men ("שלך", "לך", infinitive; never "אתם/שלכם"). The recorded lessons stay in the plural.
- Forms of address (`mobile/src/data/address.ts`): a sentence that speaks to the user carries its forms inside it, `[בחרי|בחר|בוחרים]`, or two parts when feminine and masculine are written the same, `[שלך|שלכם]`; the last part is the wording for everyone. Take `Text`/`TextInput` from `@/components/text`, never from react-native; text that leaves the screen goes through `say()`. Short button labels stay in the infinitive. In lessons, `say`/`audioOnly` are the recording and never change; the forms go in `read`/`audioRead`. Not in: "איך זה עובד", the business finder, prompts to copy, and texts addressed to clients. Tested in `test/address.test.js`.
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
- The look ("warm and soft", approved by Shiriel 28.11.2026; 14.12.2026 she chose style 2 "airy and soft" after
  rejecting the serif "magazine" look and the no-card editorial layout, see `docs/premium-design.md`): light warm
  background (#faf7f2), warm ink text (#2a241f), white cards with soft corners (16-20) and a faint outline, the next step
  on a soft terracotta card (#f1e3d6) with a dark rounded button, one terracotta accent (#b9532e) only for progress.
  17-18.12.2026: a second look, "ink", from a reference Shiriel sent, in the brand's BLACK AND CREAM only (she said no
  light pink, 18.12): cream background (#f6f1e9), white cards on a soft shadow, a black hero card with a soft charcoal
  two-tone fill and cream text, black for the active tab and progress. It is the default; the warm look stays in
  Settings > המראה (`src/theme/look.ts`). No pink, wine or purple.
  All values live in `src/theme/colors.ts`, with a dark version. Type (`src/theme/type.ts`): ONE Hebrew sans,
  Assistant (static weights 300-800 in `mobile/assets/fonts`), headlines extra bold; Poppins only for small Latin labels.
  No serif, no handwriting font (dropped 28.11.2026). Real covers (`mobile/assets/covers`, `scripts/make-covers.mjs`).
  Avoid the "made with AI" look: no purple, gradients, glow, sparkle icons, confetti, emoji or pastel tiles everywhere.
  24.12.2026: one accent in the ink look, DARK GOLD (approved by Shiriel), only for progress, something achieved and the
  one important button (`accent`, `heroAccent`, `cta`). Never for plain text, links or decoration. Text contrast is tested.
  The app answers one question at every moment: what is happening with me now, and what is the next step (24.12.2026).
  Five tabs named by what one does there (`components/tabs.ts`): בית, המסלול שלי, ללמוד, לשאול, הלקוחות שלי. Every inner
  screen is shared by all tabs (`src/app/(home,path,learn,talk,work)`) and opens in the current one; one tap on a tab lands
  on its main screen. Home holds THREE things only: today's one task, the step after it, one number that moves.
  The streak stands under the greeting on home, in gold; one day off a week does not break it. Counted words go through `data/format.ts` ("יום אחד", never "1 ימים").
  The student builds their own business first and it is their first client (`components/own-business.tsx`, `own` in `data/training.ts`). Never promise income, clients or time to a result: what is promised is a path, tools and steps. Weeks are study time.
  The screen "איך זה עובד" before the questions is the method in five stations, from Shiriel's brief: do not change it without Shiriel. Home is mounted behind the questions, so nothing may be chosen there before `onboarded`.
  "What is most stuck" picks the first task and says why (`data/path.ts`), which stage it was brought from and where the path goes on; after it the ten stages keep their order.
  Daily loop (`screens/overview.tsx`, `data/mine.ts`): one task a day, a check that drops in, tomorrow's task waiting,
  what changed since yesterday, a celebration for a finished stage or a milestone.
  "עזרה" is always in the same corner (`components/help.tsx`) and knows the screen; every new screen gets a sentence in
  `data/screens.ts`, shown once on the first visit. Empty screens explain the first step (`components/empty.tsx`).
  A new user answers four questions (`screens/onboarding.tsx`) and starts empty. Sample data only by choice, in Settings.
  The training is ten stages, from the head to the hands (`data/training.ts`, `docs/training.md`): every lesson in exactly
  one stage, every stage ends in an asset for the portfolio. Add a lesson = place it there (tested).
  The brand facing the user is Si only ("העוזר של Si", "סוכני Si"): never name the model or its maker on a screen.
  Exposure is part of the method (Shiriel, 24.12.2026): a stable business needs a face people know. Content and agents may start small
  (hands, screen, voice) but never teach carousels or faceless content as a replacement for showing up. Tested in `test/agents.test.js`.
  Never invent testimonials, results or market prices; examples are marked as examples.
  Packages (`src/data/plans.ts`, `docs/packages.md`): prices from Shiriel (24.12.2026), always the founders' price WITH the regular price after it and the total. No free package: only the diagnosis and the guides are free. All content is open in every package; only the people features lock.
  Si's assistant has a daily and a monthly quota (`data/usage.ts`), always shown, with a word at 80%. Only a real answer is counted, never "אין לי חומר".
  "מסלול הליבה" = stages 1 to 8; in ללמוד the other lessons are folded under "להעמקה".
  Stores: `data/store.ts`, read with `x.useStore()` (a hook named just `use` is cached by the React compiler).
  The app opens with the logo animation (`src/components/intro.tsx`).
  Team dashboard "ניהול המערכת" (`screens/admin.tsx`, `data/team.ts`): a team member switches between the team view and
  the student view (the "ניהול" chip in the top bar goes back; students never see it, the address is /admin). Demo data until the server's admin API exists.
  Users are young beginners: encouraging, no jargon.
  "לבנות אסטרטגיה עם Si" (`screens/strategy.tsx`, `data/strategy.ts`, `src/agents/strategy.js`, `docs/strategy-agent.md`): the PERSON
  chooses the direction, Si writes. It is not connected yet, and the screen says so: never show a made-up strategy.
  "מנהל פיננסי" (`screens/finance.tsx`, `data/finance.ts`, `data/books.ts`): the calculations are the same as in the spreadsheet
  (`scripts/business-dashboard.py`); change both together, `test/finance.test.js` compares them. Pension and study fund numbers stay marked as unverified until an accountant approves them.
- Lesson videos (`docs/lesson-videos.md`): `node scripts/lesson-video.mjs <lessonId>` draws slides in the brand look, adds the Hebrew
  voiceover from `media-src/<id>/`, writes the mp4, the audio form and captions; the player plays them with expo-video. A lesson without files is read on the screen and says so.
- Before merging: `cd mobile && npm run typecheck`.
