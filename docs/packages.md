# Packages (החבילות)

Structure set by Shiriel on 14.12.2026. **Names and prices are placeholders** and shown in the app as "זמני".

| Package (placeholder name) | What it is | Includes |
|---|---|---|
| בסיס (`base`) | The app alone | ALL content: the full journey (all 7 stages), every course including paid campaigns and social, every lesson format, the library, the business tools, the AI assistant and agents (app and WhatsApp). **No** WhatsApp community, **no** weekly lives, **no** human mentor. |
| מתקדם (`advanced`, was `plus`) | Base + people | Everything in base, plus the WhatsApp community, weekly lives, and answers from a human mentor (the mentor answers in the app, with a notification). |
| ליווי אישי (`personal`, was `mentor`) | 1:1 coaching | Everything in advanced, plus one-on-one sessions with Shiriel. Can start on day one (learning in the app + 1:1 sessions) or be added later along the way. Not only for people who already reached ₪10,000. |

## Moving between packages
- בסיס -> מתקדם at any time; everything learned stays.
- בסיס or מתקדם -> ליווי אישי at any point along the way.
- ליווי אישי from day one.
Payment and upgrades happen on the website (Morning), never inside the app; access opens by email after payment.

## In the code
- `mobile/src/data/plans.ts`: `plans` (cards), `features` (community, lives, mentor, oneOnOne, each with the package that opens it), `opens()` / `has()`.
- Content (`stages`, `courses`, library items) keeps a `plan` field but is always `"base"`. Never lock content.
- Locked features show `LockChip` and open `/plans`: profile "ביחד", the mentor row in העוזר, the weekly live in the calendar/home lists.
- In base, the assistant's "no material" answer does not hand the question to a person; from advanced up it goes to a mentor.

## Still to do
- **Server-side enforcement**: the app only shows locks. The server must check the user's package on every route that serves a locked feature (community, lives, mentor questions, 1:1 booking). Not built yet.
- Final names, prices and the exact contents of each package (from Shiriel).


## 24.12.2026: מה כלול ומה לא

במסך החבילות יש עכשיו "כלול במחיר" ו"לא כלול" (`covered`, `notCovered` ב-`plans.ts`). העוזר והסוכנים של Si הם חלק מהמחיר, בלי מנוי
נוסף. מחיר (`price`), תקופת חיוב (`billing`) והמלצות (`proofs`) מחכים לנתונים אמיתיים משיריאל, ולא מוצגים עד אז.
