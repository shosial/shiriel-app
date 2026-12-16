# Guides and checklists (16.12.2026)

Short written references next to the lessons, in the library under "מדריכים". One JSON file per guide in
`mobile/src/content/guides/`, shown at `/guide/<id>` (`mobile/src/screens/guide.tsx`). Sections marked
`check` get boxes to tick (kept while the screen is open; saving per user comes with the server).
Each guide has a `domain`, and the agents of that area read it too (`src/agents/knowledge.js`).

| id | title | area |
| --- | --- | --- |
| filming-day | צ׳ק ליסט ליום צילום | filming |
| editing-inspiration | מדריך עזר לעריכות, עם השראות | editing |
| editing-ai | עריכה עם AI | editing |
| editing-capcut | עריכה ב-CapCut, צעד אחר צעד | editing |
| manychat | ManyChat: הודעות אוטומטיות באינסטגרם | organic |

## Checked against the web (16.12.2026), and what is still open
- CapCut: auto captions on phone, web and desktop; whether Hebrew is in the language list could not be confirmed
  from an official source, so the guide says to check the list and gives Edits / Submagic as a fallback.
  Free vs Pro and the Pro price differ between sources: the guide gives no price.
- ManyChat: comment, story reply, DM keyword and live triggers; automated messages only after the user acts,
  for 24 hours. Pricing changed in 2026 (free plan cut; Pro from about $15/month by contacts): sources disagree,
  the guide says to check the site. manychat.com itself was not reachable from the build machine.
- Instagram "allow access to messages" path is from Instagram's help center and may be labelled differently.

## For Shiriel to approve
1. The tools named in the AI guide (CapCut, Edits, Adobe Podcast, Submagic, Claude). Add or remove any she uses.
2. Her own editing styles and inspiration accounts to add to the inspiration guide.
3. Equipment list on the filming day: does she recommend a specific mic or light?
4. ManyChat: "עריכה במאניצ׳אט" was read as building and editing automations. Is that what she meant?
5. Should guides open in every package (now: yes, like all content)?
