// Draws the sample lesson covers for the demo (mobile/assets/covers): small, real-looking pieces of the work
// each lesson teaches (a first message, a price quote, a reels grid, an ad budget, a content calendar,
// a follow-up), in the app's paper, ink and terracotta. Shiriel's real covers will replace them.
// Run: node scripts/make-covers.mjs (needs Playwright with Chromium, like make-icons.mjs)
import { createRequire } from "node:module";
import path from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// fonts as data URIs: a page set with setContent cannot load file:// fonts, and falls back to a serif
const font = f => `data:font/ttf;base64,${readFileSync(path.join(root, "mobile/assets/fonts", f)).toString("base64")}`;
const css = `
@font-face{font-family:H;font-weight:400;src:url(${font("Heebo_400Regular.ttf")})}
@font-face{font-family:H;font-weight:700;src:url(${font("Heebo_700Bold.ttf")})}
@font-face{font-family:H;font-weight:800;src:url(${font("Heebo_800ExtraBold.ttf")})}
@font-face{font-family:F;src:url(${font("Heebo_800ExtraBold.ttf")})} /* was a serif, dropped 28.11 */
@font-face{font-family:P;font-weight:400;src:url(${font("Poppins_400Regular.ttf")})}
*{box-sizing:border-box;margin:0}body{width:400px;height:500px;font-family:H;direction:rtl;color:#1d1814;overflow:hidden}
.w{width:400px;height:500px;position:relative;padding:34px 30px;display:flex;flex-direction:column;gap:14px}
.b{border-radius:14px;padding:12px 15px;font-size:17px;line-height:1.35;max-width:300px;box-shadow:0 1px 0 rgba(0,0,0,.08)}
.t{font-family:P;font-size:11px;opacity:.5}
.line{height:9px;border-radius:2px;background:rgba(29,24,20,.12)}`;

const covers = {
  "first-message": `<div class="w" style="background:#e6ddd0">
    <div class="t" style="text-align:center">היום 18:42</div>
    <div class="b" style="background:#fffdf8;align-self:flex-start">היי נועה, ראיתי את הסטורי על המאפה החדש. מי מצלם אצלכם?</div>
    <div class="t" style="align-self:flex-start;margin-top:-8px">✓✓ נקרא</div>
    <div class="b" style="background:#1d1814;color:#f4efe7;align-self:flex-end">אני לבד, מהטלפון. למה?</div>
    <div class="b" style="background:#fffdf8;align-self:flex-start">כי הוא נראה מעולה. יש לי רעיון קטן לסדרה, אפשר לשלוח?</div>
    <div style="position:absolute;bottom:26px;left:30px;right:30px;height:44px;border-radius:22px;background:#fffdf8;display:flex;align-items:center;padding:0 16px;color:rgba(29,24,20,.4);font-size:15px">הודעה</div></div>`,
  "price-quote": `<div class="w" style="background:#b9532e;padding:40px 36px">
    <div style="background:#fbf8f3;flex:1;padding:26px 24px;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
      <div style="font-family:F;font-size:30px">הצעת מחיר</div><div class="t">No. 0412 · 16.11.26</div>
      <div style="height:1.5px;background:#1d1814;margin:6px 0"></div>
      <div style="display:flex;justify-content:space-between;font-size:15px"><span>ניהול אינסטגרם</span><span style="font-family:P">12×</span></div>
      <div style="display:flex;justify-content:space-between;font-size:15px"><span>רילס מאחורי הקלעים</span><span style="font-family:P">4×</span></div>
      <div style="display:flex;justify-content:space-between;font-size:15px"><span>דוח חודשי</span><span style="font-family:P">1×</span></div>
      <div class="line" style="width:70%"></div><div class="line" style="width:50%"></div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:baseline"><span style="font-weight:700">לחודש</span><span style="font-family:F;font-size:34px">₪3,200</span></div>
      <div style="border-top:1px solid rgba(29,24,20,.3);padding-top:6px;font-size:12px;opacity:.6">חתימה</div></div></div>`,
  "reels": `<div class="w" style="background:#1d1814;align-items:center;justify-content:center">
    <div style="width:220px;height:420px;border-radius:30px;border:6px solid #3a332d;background:#f4efe7;padding:14px 8px;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;align-content:start">
      ${["#b9532e","#d8c7b0","#6b5444","#e6ddd0","#1d1814","#a5694f","#4c6a55","#c9b79c","#2f2721","#e0a650","#8a3a1d","#d8c7b0"].map((c,i)=>`<div style="aspect-ratio:9/16;background:${c};position:relative">${i%4===0?'<div style="position:absolute;bottom:4px;left:4px;color:#fff;font-family:P;font-size:9px">▶ 12K</div>':''}</div>`).join("")}
    </div></div>`,
  "first-campaign": `<div class="w" style="background:#f4efe7">
    <div style="font-weight:700;font-size:15px">קמפיין · סטודיו פילאטיס</div>
    <div style="border:1px solid rgba(29,24,20,.2);padding:16px;display:flex;flex-direction:column;gap:10px;background:#fbf8f3">
      <div class="t" style="opacity:.6">תקציב יומי</div><div style="font-family:F;font-size:40px;line-height:1">₪40</div>
      <div style="height:4px;background:rgba(29,24,20,.12);position:relative"><div style="width:35%;height:4px;background:#1d1814"></div><div style="position:absolute;left:33%;top:-6px;width:16px;height:16px;border-radius:50%;background:#1d1814;transform:translateX(-50%)"></div></div></div>
    <div style="border:1px solid rgba(29,24,20,.2);padding:16px;background:#fbf8f3;font-size:14px;line-height:1.7">קהל: נשים 25-40<br>אזור: 5 ק"מ מהסטודיו<br>מטרה: הודעות בוואטסאפ</div>
    <svg width="340" height="110" viewBox="0 0 340 110"><polyline fill="none" stroke="#b9532e" stroke-width="3" points="0,95 40,88 80,90 120,70 160,74 200,50 240,46 280,30 340,14"/><line x1="0" y1="109" x2="340" y2="109" stroke="#1d1814" stroke-width="1"/></svg></div>`,
  "content-calendar": `<div class="w" style="background:#e3e9df">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:F;font-size:34px">דצמבר</span><span class="t" style="opacity:.6">2026</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;font-family:P;font-size:12px;text-align:center">
      ${["א","ב","ג","ד","ה","ו","ש"].map(d=>`<div style="font-family:H;font-weight:700;opacity:.5">${d}</div>`).join("")}
      ${Array.from({length:35},(_,i)=>{const d=i-1;const on=[2,4,7,9,11,14,16,18,21,23,25,28].includes(d);return `<div style="height:42px;background:${d>0&&d<32?"#f6f8f4":"transparent"};padding-top:4px;position:relative">${d>0&&d<32?d:""}${on?`<div style="position:absolute;bottom:6px;left:50%;width:7px;height:7px;border-radius:50%;background:${d%3?"#1d1814":"#b9532e"};transform:translateX(-50%)"></div>`:""}</div>`}).join("")}
    </div>
    <div style="display:flex;gap:16px;font-size:13px"><span>● רילס</span><span style="color:#b9532e">● סטורי</span></div></div>`,
  "follow-up": `<div class="w" style="background:#f1e6d3;justify-content:center;gap:18px">
    ${[["יום 1","ההודעה הראשונה",1],["יום 3","משהו חדש שראיתי אצלם",1],["יום 7","שאלה קצרה אחת, ואז עוצרים",0]].map(([d,t,on])=>`<div style="display:flex;gap:16px;align-items:center"><div style="width:44px;height:44px;border-radius:50%;${on?"background:#1d1814;color:#f4efe7":"border:1.5px solid #b9532e;color:#b9532e"};display:flex;align-items:center;justify-content:center;font-family:P;font-size:13px">${d.split(" ")[1]}</div><div><div class="t" style="opacity:.6">${d}</div><div style="font-size:19px;font-weight:700">${t}</div></div></div>`).join('<div style="width:1.5px;height:22px;background:rgba(29,24,20,.3);margin-right:21px"></div>')}</div>`,
  // the course areas (src/content), 14.12.2026: no serif, Heebo only
  "business-setup": `<div class="w" style="background:#efe6d8;justify-content:center">
    <div style="background:#fbf8f3;padding:24px 22px;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 30px rgba(0,0,0,.12)">
      <div style="font-weight:800;font-size:26px">פתיחת תיק עוסק</div><div class="t">gov.il · 2026</div>
      <div style="height:1.5px;background:#1d1814;margin:4px 0"></div>
      ${[["תעודת זהות",1],["אישור חשבון בנק",1],["סוג תיק: פטור",1],["שליחה",0]].map(([t,on])=>`<div style="display:flex;gap:12px;align-items:center;font-size:17px"><div style="width:22px;height:22px;border-radius:6px;${on?"background:#1d1814":"border:1.5px solid #b9532e"}"></div>${t}</div>`).join("")}
      <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:13px;opacity:.6">תקרה לשנה</span><span style="font-family:P;font-size:24px">₪122,833</span></div></div></div>`,
  "sales-call": `<div class="w" style="background:#f4efe7;justify-content:center;gap:10px">
    <div style="font-weight:800;font-size:24px;margin-bottom:6px">שיחת היכרות · 20 דק׳</div>
    ${["פתיחה","שאלות","סיכום במילים שלהם","הצעה אחת","צעד הבא + תאריך"].map((t,i)=>`<div style="display:flex;gap:14px;align-items:center;background:${i===2?"#1d1814":"#fbf8f3"};color:${i===2?"#f4efe7":"#1d1814"};border-radius:14px;padding:12px 14px;font-size:17px"><span style="font-family:P;font-size:12px;opacity:.6">0${i+1}</span>${t}</div>`).join("")}</div>`,
  "strategy": `<div class="w" style="background:#e9e2d6;justify-content:center">
    <div style="background:#fbf8f3;border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:14px">
      <div class="t" style="opacity:.6">כרטיס לקוח</div>
      ${[["מי","סטודיו פילאטיס, 1-3 עובדים"],["מה כואב","״אין לי זמן לתוכן״"],["מה רוצים","שיעורים מלאים"]].map(([k,v])=>`<div><div style="font-size:12px;color:#b9532e;font-weight:700">${k}</div><div style="font-size:19px;font-weight:700">${v}</div></div>`).join('<div style="height:1px;background:rgba(29,24,20,.12)"></div>')}
    </div><div style="font-size:15px;opacity:.7;padding:0 4px">אני עוזר ל... להשיג... בלי...</div></div>`,
  "pricing": `<div class="w" style="background:#b9532e;justify-content:center;gap:10px">
    ${[["קטנה","₪1,500",0],["בינונית","₪2,500",1],["מלאה","₪3,800",0]].map(([t,p,on])=>`<div style="background:${on?"#1d1814":"#fbf8f3"};color:${on?"#f4efe7":"#1d1814"};border-radius:16px;padding:16px 18px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:800;font-size:20px">${t}</div>${on?'<div style="font-size:12px;opacity:.7">הכי פופולרי</div>':""}</div><div style="font-family:P;font-size:24px">${p}</div></div>`).join("")}
    <div style="color:#fbf8f3;font-size:15px;margin-top:6px">10,000 ÷ 2,500 = 4 לקוחות</div></div>`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 500 } });
// ONLY=a,b draws just those covers and leaves the rest as they are
const only = process.env.ONLY?.split(",");
for (const [name, body] of Object.entries(covers).filter(([n]) => !only || only.includes(n))) {
  await page.setContent(`<!doctype html><html dir="rtl"><head><meta charset="utf8"><style>${css}</style></head><body>${body}</body></html>`);
  await page.waitForTimeout(150);
  const file = path.join(root, "mobile/assets/covers", `${name}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 82 });
  console.log("  ✓", path.relative(root, file));
}
await browser.close();
