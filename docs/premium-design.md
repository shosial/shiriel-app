# Premium look and student tracking (14.12.2026)

Shiriel: the app still felt "AI". She wants it premium, a little fancy, fun to open, like a game you
want to binge: always see what is next and which stage you are in. Plus a small logo animation on open.

Research and the three directions: Claude Doc "Si שיווק חכם: מחקר ועיצוב פרימיום" (in the project),
boards in the project files `premium-design/`.

## Direction B "magazine" (chosen by Shiriel 14.12.2026)
- Everything approved stays: warm paper, warm ink, one terracotta accent, Heebo for all reading and tapping.
- New: headlines and big numerals in a Hebrew serif, Frank Ruhl Libre (OFL, `mobile/assets/fonts`).
- The one next step sits on a dark ink card (was soft terracotta). The soft terracotta stays for the studio (`soft`).
- Terracotta only marks progress: the current stage, today, the next milestone.
- Seals instead of icons for milestones. No confetti, no gradients, no glow, no generic sparkle icons.
- Switching direction touches only `src/theme/type.ts` and `src/theme/colors.ts`.

## What was added
| Area | Where | Notes |
|---|---|---|
| Opening animation | `components/intro.tsx` | plate, "Si" written left to right, the sparkle lights with one beat, name and line rise. ~2.5 s, tap to skip, only a fade with reduce motion. Layers from `scripts/make-icons.mjs` (`ONLY=intro`). |
| Home "היום שלי" | `screens/overview.tsx` | stage bar, next step + what it opens, streak and money side by side, next milestone, today 01-05, a quiet celebration when the day is done |
| The journey tab "המסע" (was "למידה") | `screens/learn.tsx`, `screens/journey-path.tsx` | 7 stages, the current one open with lessons, tasks and milestone; the library below |
| Milestones | `screens/milestones.tsx` | 9 seals, earned with dates, the next in the accent |
| My money | `screens/money.tsx` | month vs goal, bars by month, who paid, add income |
| Packages | `data/plans.ts`, `screens/plans.tsx` | see `docs/packages.md`: all content open in every package; only people features (community, lives, mentor, 1:1) lock, with a lock chip -> packages screen |

## 14.12, round 2: no cards, new structure
Shiriel still felt "AI"; the rounded cards and pill buttons were the cause. Inspired (structure only) by her other app:
- Editorial look: ink rules + hairlines instead of cards, radius 2-4, full-bleed ink band for the next step, covers for items.
- Top bar on every tab: avatar, bell, logo, search.
- Tabs: בית / ספרייה / המסלול שלי / העוזר / העסק שלי. Profile (from the avatar): notifications, community, events, plan, settings.
- המסלול שלי: tabs (my path / in progress / saved / done), the goal in the user's words, next step, steps done, path chapters.
- Path setup: where do you want to get (free text), where are you today, hours a week, what worries you -> a path with a time estimate.
- העוזר: WhatsApp band, ready-made starters, chat.

## 14.12, round 3: style 2 "airy and soft"
She did not like round 2's look or the serif font. From a board of 4 styles on the same home screen
(Rubik white cards / Assistant airy / IBM Plex sharp / Heebo dark) she chose **2: Assistant, airy and soft**:
one sans font (Assistant), white cards with soft corners, next step on a soft terracotta card, dark rounded button.
The structure from round 2 (tabs, top bar, path setup, library, assistant) stays.

## Open (for Shiriel)
- Stage names and contents (first proposal in `data/journey.ts`), milestone list.
- Packages: names, what each includes, prices. The lock must also be enforced on the server (later stage).
- The goal: set by the student on joining (amount + date). Today it is sample data.


## 24.12.2026: a clearer app (replaces the tabs and home described above)

- Tabs: בית / המסלול שלי / ללמוד / לשאול / הלקוחות שלי. Top bar: avatar, logo, "עזרה". The path is a map of ten stations.
- Home: today's one task (black card), the next step, one moving number. Nothing else.
- Dark gold is the one accent in the ink look: progress, achievement, the important button. Values in `src/theme/colors.ts`.
- Darker secondary text, 14px is the smallest size, 28-32px between blocks, 22px between the cards on home.
- Covers (`scripts/make-covers.mjs`) in cream, ink, sand and dark gold, and one for each stage. The recorded lesson videos
  still hold the older terracotta.
