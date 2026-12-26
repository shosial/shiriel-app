// How the user asked to be spoken to (mobile/src/data/address.ts): f = feminine, m = masculine, n = a wording that fits everyone.
// The app's texts carry their forms inside them, "[בחרי|בחר|בוחרים]"; the last one is always the wording for everyone.
// The agents and the lesson videos read the material in that wording, and the agent itself speaks in the form that was chosen.
export const forms = ["f", "m", "n"];

const TOKEN = /\[([^[\]|]+(?:\|[^[\]|]+){1,2})\]/g;
export const resolve = (text, form = "n") => text.replace(TOKEN, (_, inside) => {
  const parts = inside.split("|");
  return form === "n" ? parts[parts.length - 1] : form === "m" && parts.length === 3 ? parts[1] : parts[0];
});

// a whole file of the content, in the wording for everyone
export const general = o => typeof o === "string" ? resolve(o)
  : Array.isArray(o) ? o.map(general)
  : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, general(v)]))
  : o;

const rules = {
  f: "פונים למשתמשת בלשון נקבה, ביחידה, כמו שביקשה: ״בחרי״, ״כתבי״, ״שלך״. גם הודעות וטקסטים שהיא תשלח בשמה כתובים בלשון נקבה (״אני מצרפת״).",
  m: "פונים למשתמש בלשון זכר, ביחיד, כמו שביקש: ״בחר״, ״כתוב״, ״שלך״. גם הודעות וטקסטים שהוא ישלח בשמו כתובים בלשון זכר (״אני מצרף״).",
};
// the line for the agent's rules, or undefined when nothing was chosen and the agent's own general rule stands
export function addressRule(form = "n") {
  if (!forms.includes(form)) throw new Error(`unknown form of address: ${form}`);
  return rules[form];
}
