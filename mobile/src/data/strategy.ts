// "לבנות אסטרטגיה עם Si" (24.12.2026): eight questions about the student's own business, then Si offers directions, the student
// chooses one, and gets one written strategy. Everything written is kept on this device after every step.
// The words of Si come from the server (src/agents/strategy.js). Until it is connected (EXPO_PUBLIC_API_URL) the questions and
// the kept answers work, and the screen says plainly that the writing does not. Nothing here ever makes up an answer.
import { address } from "./address";
import data from "@/content/tools/strategy-builder.json";
import { createStore } from "./store";
import { usage } from "./usage";

export type Question = { key: string; title: string; question: string; hint: string; need: string };
export const questions = data.questions as Question[];
export const UNKNOWN = "עוד לא ידוע לי";

export type Direction = { title: string; evidence: string; number: string; offer: string; risk: string };
export type Directions = { summary: string; options: Direction[]; best: number; bestWhy: string };
export type Plan = {
  headline: string;
  number: { what: string; from: string; to: string; by: string; check: string };
  diagnosis: { stuck: string; because: string };
  offer: { sentence: string; included: string[]; excluded: string[]; different: string };
  audience: { who: string; moment: string; pain: string; want: string };
  message: { core: string; hooks: string[]; ask: string };
  content: { channels: string; mix: string; ideas: { stage: string; format: string; title: string; opening: string }[] };
  outreach: { who: string; first: string; followup: string; pace: string };
  pricing: { calc: string[]; price: string; say: string; expensive: string };
  week: { day: string; do: string; minutes: number }[];
  gaps: { what: string; how: string }[];
};
export type PartKey = keyof Plan;

type State = {
  step: "intro" | "ask" | "review" | "clarify" | "choose" | "plan";
  at: number; editing: boolean; answers: Record<string, string>;
  more: { question: string; answer: string }[]; checked: boolean;
  directions: Directions | null; pick: number; own: string; plan: Plan | null; done: number[];
};
const empty: State = { step: "intro", at: 0, editing: false, answers: {}, more: [], checked: false, directions: null, pick: 0, own: "", plan: null, done: [] };
export const strategy = createStore<State>("strategy", empty);

// a changed answer makes what was built from the old one out of date
export function saveAnswer(key: string, value: string) {
  const s = strategy.get(), v = value.trim();
  if (s.answers[key] === v) return;
  strategy.set({ answers: { ...s.answers, [key]: v }, more: [], checked: false, directions: null, pick: 0, own: "", plan: null, done: [] });
}
export const answered = (a: Record<string, string>) => questions.filter(q => a[q.key]?.trim()).length;
export const answersText = (a: Record<string, string>) =>
  ["התשובות שלי על העסק", ...questions.filter(q => a[q.key]?.trim()).map(q => `${q.title}: ${a[q.key]}`)].join("\n\n");

// ---- the written strategy as sections: label, and one text or a list. Used by the screen and by the message one sends ----
export type Part = { key: PartKey; title: string; rows: [string, string | string[]][] };
export const parts = (p: Plan): Part[] => [
  { key: "number", title: "המספר שצריך לזוז", rows: [["מה מודדים", p.number.what], ["היום", p.number.from], ["לאן מכוונים", p.number.to], ["עד מתי", p.number.by], ["איך בודקים כל שבוע", p.number.check]] },
  { key: "diagnosis", title: "איפה זה נתקע", rows: [["", p.diagnosis.stuck], ["על מה זה מבוסס", p.diagnosis.because]] },
  { key: "offer", title: "ההצעה", rows: [["משפט ההצעה", p.offer.sentence], ["מה כלול", p.offer.included], ["מה לא כלול", p.offer.excluded], ["מה שונה אצלך", p.offer.different]] },
  { key: "audience", title: "הקהל", rows: [["מי", p.audience.who], ["הרגע שלפני הקנייה", p.audience.moment], ["מה כואב, במילים שלו", p.audience.pain], ["מה הוא רוצה", p.audience.want]] },
  { key: "message", title: "המסר", rows: [["המסר המרכזי", p.message.core], ["פתיחים", p.message.hooks], ["הזמנה אחת לפנות", p.message.ask]] },
  { key: "content", title: "התוכן", rows: [["איפה", p.content.channels], ["כמה בשבוע", p.content.mix], ["רעיונות מוכנים", p.content.ideas.map(i => `${i.stage}, ${i.format}: ${i.title}\nפתיח: ״${i.opening}״`)]] },
  { key: "outreach", title: "הפנייה", rows: [["למי פונים קודם", p.outreach.who], ["הודעה ראשונה", p.outreach.first], ["מעקב אחרי כמה ימים", p.outreach.followup], ["קצב", p.outreach.pace]] },
  { key: "pricing", title: "התמחור", rows: [["החשבון, מהמספרים שלך", p.pricing.calc], ["ההמלצה", p.pricing.price], ["איך אומרים את זה", p.pricing.say], ["כשאומרים ״יקר לי״", p.pricing.expensive]] },
  { key: "gaps", title: "מה עוד צריך לבדוק", rows: [["", p.gaps.map(g => `${g.what}\n${g.how}`)]] },
];
export function planText(p: Plan) {
  const body = parts(p).map(s => [s.title, ...s.rows.map(([l, v]) => `${l ? `${l}: ` : ""}${Array.isArray(v) ? `\n${v.map(x => `- ${x}`).join("\n")}` : v}`)].join("\n"));
  return [p.headline, ...body, ["השבוע הקרוב", ...p.week.map(w => `- ${w.day}: ${w.do} (${w.minutes} דקות)`)].join("\n")].join("\n\n");
}

// ---- the server ----
const api = process.env.EXPO_PUBLIC_API_URL ?? "";
export const connected = !!api;

export class SiError extends Error {}
const words: Record<string, string> = {
  not_logged_in: "צריך להיכנס שוב לחשבון. מה שכתבת שמור.",
  quota: "המכסה נגמרה להיום. מה שכתבת שמור, ואפשר להמשיך כשהיא מתחדשת.",
};
// one request = one question of the quota, counted only when an answer really came. The server does the real counting.
async function request<T>(step: string, body: object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${api}/api/strategy/${step}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: address.get().form, ...body }) });
  } catch { throw new SiError("אין כרגע חיבור. מה שכתבת שמור, ואפשר לנסות שוב."); }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new SiError(words[json?.code] ?? "משהו השתבש בדרך. מה שכתבת שמור, ואפשר לנסות שוב.");
  usage.count();
  return json as T;
}
const talk = () => { const { answers, more } = strategy.get(); return { answers, more }; };
const chosen = () => { const { directions, pick, own } = strategy.get(); return { direction: directions!.options[pick], own }; };

export const si = {
  // asks what is missing, once per set of answers. Returns true when there is something more to ask
  async clarify() {
    const { questions: q } = await request<{ questions: { question: string }[] }>("clarify", { answers: strategy.get().answers });
    strategy.set({ more: q.map(x => ({ question: x.question, answer: "" })), checked: true, step: q.length ? "clarify" : "review" });
    return q.length > 0;
  },
  async directions() {
    const d = await request<Directions>("directions", talk());
    strategy.set({ directions: d, pick: d.best, own: "", plan: null, step: "choose" });
  },
  async plan() {
    strategy.set({ plan: await request<Plan>("plan", { ...talk(), ...chosen() }), done: [], step: "plan" });
  },
  async fix(part: PartKey, text: string) {
    const changed = await request<Partial<Plan>>("fix", { ...talk(), ...chosen(), plan: strategy.get().plan, part, text });
    strategy.set({ plan: { ...strategy.get().plan!, ...changed }, ...(changed.week ? { done: [] } : {}) });
  },
};
