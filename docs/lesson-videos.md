# סרטוני השיעורים (מ-14.12.2026)

שיריאל ביקשה שהשיעורים יהיו סרטונים אמיתיים ולא כרטיס כהה עם שורת טקסט: מצגת שהופכת לסרטון, לפי התסריטים והמחקר,
בעיצוב של האפליקציה. כיוון העיצוב מהמצגת לדוגמה שלה בקנבה ("מגנט לידים"): כותרת ענקית ועבה, נקודות קצרות בעמודות
עם קו דק מעליהן, מספרים קטנים, הרבה אוויר, מילת רקע גדולה ושקופה. הצבעים לא מהדוגמה אלא מהמותג: נייר חם #faf7f2,
דיו #2a241f, טרקוטה #b9532e רק למספרים ולנקודה הנוכחית, ו-#f1e3d6 לכרטיס המשימה. גופן אחד: Assistant. בלי כתב יד.

## איך נבנה סרטון (`node scripts/lesson-video.mjs <lessonId>`)
1. התוכן מגיע מ-`mobile/src/content/<area>.json`: לכל פרק כותרת, נקודות (`slide`), מה אומרים (`say`) ומה מוסיפים בשמע (`audioOnly`).
2. קריינות בעברית: vidIQ (קול "Danit", עברית ישראלית טבעית), שורה לכל פרק ואחריהן שורות ה-audioOnly. הקבצים ב-`media-src/<id>/` עם `voice.json` (אורכים).
3. השקפים מצוירים ב-HTML (Playwright), 1920x1080: פתיחה (כהה, כותרת השיעור), כרטיס פרק (כהה, מספר גדול), שקף נקודות
   (נייר, הנקודות נדלקות אחת אחת בזמן שהן נאמרות, הנוכחית עם קו טרקוטה), ומשימת היום בסוף.
4. ffmpeg מחבר: כל שקף לזמן שלו, מעבר רך, קריינות, mp4 ‏720p (בערך 2MB לדקה וחצי).
5. גרסת שמע (רק לשיעורי דיבור): הקריינות + המשפטים שמספרים מה רואים בסרטון. שיעור `visualOnly` מקבל רק סרטון.
6. כתוביות בעברית: נחתכות לפי פיסוק ומתוזמנות לפי אורך. נשמרות ב-`mobile/src/content/media/<id>.json` (וגם VTT).
   האפליקציה מציגה אותן מתחת לתמונה (לא עליה, כדי לא להסתיר נקודות), ואפשר לכבות.

## בנגן (`mobile/src/screens/lesson/media.tsx`)
expo-video (נכלל ב-Expo Go). שיעור עם קבצים מנגן אותם; הפקדים, הפרקים, 10 שניות, מהירות והמעבר בין סרטון לשמע מזיזים את הקובץ,
והמקום נשמר. שיעור בלי קבצים עדיין מראה את המסגרת המצוירת. בינתיים הניגון נעצר כשיוצאים ממסך השיעור (באפליקציה האמיתית: ניגון ברקע).

## פיילוט
`sales-1` "שיחת היכרות שהופכת ללקוח": 1:47 סרטון, 1:56 שמע, 3 פרקים, 18 שקפים. עלה 28 קרדיטים של vidIQ.

## הערכה לכל 40 השיעורים
- קריינות: בערך 42,000 תווים. לכל היותר כ-1,650 קרדיטים (28 לכל 1,000 תווים, מעוגל לשיעור), בפועל כנראה פחות. יש בחשבון כ-5,800.
- אורך: בערך 55 דקות סרטון בסך הכול (השיעורים קצרים, דקה עד שלוש).
- זמן: ציור והרכבה בערך חצי דקה לשיעור. אם מותר לסביבה להוריד מ-assets.vidiq.com, כל הקורס נבנה בשעה-שעתיים בלי עבודה ידנית.
- 5 שיעורים ויזואליים (עריכה, Claude Code, מנהל המודעות, פתיחת תיק, AI בעבודה) צריכים הקלטות מסך אמיתיות. השקפים מתאימים לפתיחה ולסיכום, אבל את הפעולות עצמן צריך להקליט.

## איפה הקבצים יגורו
בפיילוט הקבצים בתוך האפליקציה. לכל הקורס (בערך 120MB, ויגדל) לא כדאי: האפליקציה תהיה כבדה וה-repo ינופח.
ההמלצה: אחסון קבצים בענן עם CDN, למשל Cloudflare R2 (בלי עלות על הורדות, 10GB חינם) או Supabase Storage,
עם קישורים חתומים רק למי ששילם (כמו שאר התוכן הנעול לפי חבילה). מה שצריך משיריאל: לפתוח חשבון ולתת מפתח גישה כסוד בסביבה.

## פתוח
- אישור הסגנון והקול (אישה, "Danit"; אפשר גם קול גברי או שיבוט של הקול של שיריאל).
- להקליט את 5 השיעורים הוויזואליים.

## All lessons (14.12.2026)

Shiriel approved the look and the voice (Danit) and asked to run it on every lesson. The voiceovers of the other
39 lessons are made (vidIQ, 588 credits) and listed in `media-src/voice-batches.json`. To finish, in a session that
can reach `assets.vidiq.com`:

    node scripts/fetch-voice.mjs          # downloads 4 batch files, cuts them into media-src/<id>/line*.mp3 + voice.json
    node scripts/lesson-video.mjs <id>    # for each lesson
    # then add each lesson to mobile/src/content/media/index.ts

Five visual lessons (setup-2, paid-2, ai-marketing-2, editing-1, editing-2) get the slide video now, and a real
screen recording later.

## Done (14.12.2026, night)

All 43 lessons are produced (80 since 16.12, see below): 18 areas, about 66 minutes of video (each lesson 1:15 to 2:00), audio form for the
38 talk lessons, Hebrew captions for all. The 3 content-writing lessons got their voiceover the same night (84 credits,
batch 5 in `voice-batches.json`). Total vidIQ cost of the course voice: 28 + 588 + 84 = 700 credits.

    node scripts/fetch-voice.mjs              # all voice lines (they are not kept in git, only voice.json)
    node scripts/lesson-video.mjs <id>        # one lesson, ~45 seconds
    node scripts/media-index.mjs              # writes mobile/src/content/media/index.ts from what was produced

The 5 visual lessons (setup-2, paid-2, ai-marketing-2, editing-1, editing-2) play the slide video and show a card
"הדגמה על המסך בקרוב" until Shiriel's screen recordings come in. To swap in a recording later: put it in
`mobile/assets/lessons/<id>/video.mp4` (same chapter starts in the manifest, or re-time them) and remove the card for that lesson.

### Where the files are now
- In the app: `mobile/assets/lessons/<id>/` (about 107 MB for 43 lessons). Fine for Expo Go and the demo; too heavy
  for a store build, so before the app ships they move to storage (below).
- In the demo artifact: published from files. `cd mobile && npx expo export -p web --output-dir <dist>`, then `node scripts/inline-demo.mjs <dist> out/index.html --media out` keeps the
  page itself small (6.5 MB) and writes the videos to `out/media/`; the page loads them by relative path.
  Publish in two calls (each call is at most 64 MiB).

### Moving to Cloudflare R2 (what Shiriel needs to create)
1. A Cloudflare account, then R2 → Create bucket `si-lessons` (location: automatic, Europe is fine).
2. R2 → Manage API tokens → Create token with "Object Read & Write" on that bucket only. Copy the Access Key ID,
   Secret Access Key and the account's S3 endpoint.
3. Add them as environment secrets (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `R2_BUCKET`), never in code.
Then: an upload script, `src` becomes a URL, and the server signs short-lived links only for users whose package opens the lesson.

## 15.12.2026: the 13 new lessons (PR 18)
basics-1..6, ai-marketing-3..6, strategy-4, strategy-5, packages-3: voice batch 6 (196 credits), all produced.
56 lessons in all; 7 visual-only lessons now (the basics screen demos too) show the "screen demo coming soon" card.
Run renders in the foreground (`xargs -P3`), a background loop in a cloud session can be stopped between calls.

## 16.12.2026: the 24 new lessons (PR 20, 21, 24, 25)
strategy-6/7, content-writing-4, filming-1/2, editing-3, paid-4..10, organic-4..6, sales-4/5, client-work-3/4,
claude-tools-1..4: voice batches 7-9 (168 + 154 + 168 = 490 credits), all produced. None is visual-only.
80 lessons in all, about 215 MB in `mobile/assets/lessons` (moving to storage before a store build is now urgent).
Course voice total so far: 700 + 196 + 490 = 1,386 credits.

## 24.12.2026: one line recorded again
claude-tools-1, chapter 2: the last sentence now sends to the "לשאול" screen in the app instead of "בעוזר", so nobody takes Claude (a tool the
lesson teaches) for the Si assistant. A line recorded again on its own goes in `retakes` in `media-src/voice-batches.json`
(lesson, line, url, duration), and `fetch-voice.mjs` puts it over the line from the batch. Then render the lesson again. 14 credits.
Shiriel's rule: naming Claude as a tool in a lesson is fine; never present the Si assistant or agents as Claude.

## 24.12.2026: the 7 new core lessons
finance-3, finance-4, mindset-3, sales-psychology-3, strategy-8, management-4, client-work-5: one voice batch (112 credits), all produced.
87 lessons have a video. 11 more are text only until Shiriel approves voicing them: strategy-9/10, sales-psychology-4, client-psychology-3,
packages-4/5, setup-4/5/6, finance-5/6 (the say text of the last five: 5,889 characters).
Numbers that change every January (ceilings, rates) stay out of the recorded text of setup-4/5/6 and live in the dated summary points.
The older recorded business-setup lessons do carry 2026 numbers: check them in January 2027.

## 24.12.2026: exposure is part of the method
Shiriel: one has to show up on camera to build a stable business, so the content must not teach that it can be done without it. The texts of
8 recorded lessons were corrected: mindset-1, organic-1, organic-5, filming-2, paid-7, strategy-2, strategy-3, strategy-6 (one chapter in each,
10 lines, 56 credits). Each line goes in `retakes`, then `fetch-voice` and `lesson-video` for these lessons.
