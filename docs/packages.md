# Packages (החבילות)

Prices and structure: Shiriel's brief, 24.12.2026. There is **no free package**. Free = the short diagnosis (the four questions and the
first step) and the free guides. Paid = the daily work: path, tracking, tools, agents, community, mentor.

| Package | Founders | Total for the founders' period | After it | Includes |
|---|---|---|---|---|
| בסיס (`base`) | ₪127 a month, first year | ₪1,524 | ₪197 a month (₪2,364 a year) | ALL content, the tools, Si's assistant and agents up to the monthly quota |
| מלווה (`advanced`), recommended | ₪327 a month, first year | ₪3,924 | ₪497 a month (₪5,964 a year) | base + WhatsApp community, weekly lives, human mentor |
| VIP ליווי אישי (`personal`) | ₪1,997 a month, first half year | ₪11,982 | ₪2,997 a month (₪17,982 for half a year) | מלווה + 1:1 with Shiriel. Limited places, sold outside the app |

Every screen that shows a founders' price also shows the regular price after it and the total (Shiriel, 24.12.2026).
A reminder goes out one month before the price goes up.

Founders: 10 places, all packages together, no end date yet (Shiriel, 24.12.2026).

VAT: the price on the page is the final price, no VAT is added (true for a business that does not charge VAT). A price shown to
consumers in Israel has to be the total one, VAT included (section 17ד of the consumer protection law; read from secondary sources, to be
confirmed with the accountant). So when Shiriel becomes an עוסק מורשה the page never says "+ VAT": the total either stays, and VAT comes
out of it (127 leaves about 107.6), or is raised before joining opens.

Waiting for Shiriel: the yearly discount (stays a question mark for now), the quota numbers.

The sentence "one client who pays 2,000 to 3,000 covers a year" is true for base at the founders' price (1,524). At the regular price
(2,364) a client of 2,000 does not cover it, and מלווה (3,924) is not covered by one month either. So it stands on base only.

## The assistant's quota
`mobile/src/data/usage.ts`: 300 / 600 / 1,200 questions a month and 15 / 30 / 60 a day are a **proposal**. The daily limit is there so that one can ask a lot, but not use
up the month in one day (Shiriel, 24.12.2026); it opens again at midnight. Only a real answer is counted: "אין לי חומר" does not take a question (Shiriel, 24.12.2026), on the server too. Shown on "לשאול", a word at 80%, a stop at 100%, and a
short guide before the first question. Counted on the device only; the server must count. Extra credits: close to cost, a small margin,
long expiry (not built). On the server: a cheap model for simple questions, a strong one for complex work.

## Moving between packages
- בסיס -> מלווה at any time; everything learned stays.
- בסיס or מלווה -> ליווי אישי at any point along the way.
- ליווי אישי from day one.
Where בסיס and מלווה are sold (the stores, the website, or both) is still open: see the store rules before submitting. Access opens by email after payment.

## In the code
- `mobile/src/data/plans.ts`: `plans` (cards), `features` (community, lives, mentor, oneOnOne, each with the package that opens it), `opens()` / `has()`.
- Content (`stages`, `courses`, library items) keeps a `plan` field but is always `"base"`. Never lock content.
- Locked features show `LockChip` and open `/plans`: profile "ביחד", the mentor row in העוזר, the weekly live in the calendar/home lists.
- In base, the assistant's "no material" answer does not hand the question to a person; from advanced up it goes to a mentor.

## Still to do
- **Server-side enforcement**: the app only shows locks. The server must check the user's package on every route that serves a locked feature (community, lives, mentor questions, 1:1 booking). Not built yet.
