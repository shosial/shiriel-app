// The user's own data: leads, meetings, income and the place on the path. A new user starts empty, and every screen
// explains the first step. With "sample data" on (Settings), the same hooks return the sample student's data.
// Kept on this device only until the server exists (data/store.ts).
import { createStore } from "./store";
import { user, useUser } from "./user";
import { firstStage, firstTask, goalSum, optionalStages, usePath, type PathAnswers } from "./path";
import * as demo from "./demo";
import * as sample from "./journey";
import type { JourneyStep, Milestone, Stage } from "./journey";
import { findLesson, streak as sampleStreak } from "./lessons";
import { coreStages, stageOf, training } from "./training";
import { findDrill } from "./practice";
import { assets, findAsset, isReady, portfolio } from "./portfolio";

export type Lead = {
  id: string; name: string; business: string; source: string; status: demo.LeadStatus; phone?: string;
  next?: string; price?: number; note?: string; paid?: boolean;
};
export type Meeting = { id: string; day: string; time: string; title: string; sub?: string; source?: string; start?: string };
type Income = { id: string; what: string; sum: number; date: string };
type Mine = { leads: Lead[]; meetings: Meeting[]; income: Income[]; done: Record<string, string>; lessons: string[]; days: string[]; wins: { date: string; text: string }[];
  // the daily loop (24.12.2026): the one task of the day, how many steps were done when each day opened, and what was celebrated
  focus?: { date: string; id: string }; visit?: { date: string; start: number; before?: { date: string; start: number } }; celebrated: string[] };

const store = createStore<Mine>("mine", { leads: [], meetings: [], income: [], done: {}, lessons: [], days: [], wins: [], celebrated: [] });

// ---- dates, in Israel time ----
export const isoDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const shift = (iso: string, days: number) => { const d = at(iso); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
export const monthName = (key: string) => months[Number(key.slice(5, 7)) - 1];
const weekday = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
export const dateLabel = (iso = isoDay()) => `יום ${weekday[at(iso).getUTCDay()]}, ${at(iso).getUTCDate()} ב${months[at(iso).getUTCMonth()]}`;
export const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", hour: "2-digit", hour12: false }).format(new Date()));
  return h < 5 ? "לילה טוב" : h < 12 ? "בוקר טוב" : h < 17 ? "צהריים טובים" : h < 21 ? "ערב טוב" : "לילה טוב";
};

export const id = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
// something was done today: it counts for the streak
const today = (days: string[]) => (days.includes(isoDay()) ? days : [...days, isoDay()]);
// a small win, in words, with the day it happened
const won = (text: string) => ({ days: today(store.get().days), wins: [{ date: isoDay(), text }, ...store.get().wins].slice(0, 200) });

export const mine = {
  addLead(l: Pick<Lead, "name" | "business" | "phone">) {
    const lead: Lead = { ...l, id: id(), source: "נוסף ידנית", status: "new" };
    store.set({ leads: [lead, ...store.get().leads], ...won(`נוסף עסק לרשימה: ${lead.name}`) });
    return lead.id;
  },
  updateLead(leadId: string, patch: Partial<Lead>) { store.set({ leads: store.get().leads.map(l => (l.id === leadId ? { ...l, ...patch } : l)) }); },
  removeLead(leadId: string) { store.set({ leads: store.get().leads.filter(l => l.id !== leadId) }); },
  addMeeting(m: { title: string; date: string; time: string }) {
    const meeting: Meeting = { id: id(), title: m.title, day: dateLabel(m.date), time: m.time, start: `${m.date}T${m.time}` };
    store.set({ meetings: [...store.get().meetings, meeting].sort((a, b) => (a.start ?? "").localeCompare(b.start ?? "")) });
  },
  addIncome(what: string, sum: number, date = isoDay()) { store.set({ income: [...store.get().income, { id: id(), what, sum, date }], ...won("נרשמה הכנסה") }); },
  removeIncome(incomeId: string) { store.set({ income: store.get().income.filter(x => x.id !== incomeId) }); },
  stepDone(stepId: string, title: string) {
    if (!store.get().done[stepId]) store.set({ done: { ...store.get().done, [stepId]: isoDay() }, ...won(title) });
  },
  practiceDone(practiceId: string, title: string) { if (!user.get().sample) mine.stepDone(`p-${practiceId}`, `תרגול: ${title}`); },
  win(text: string) { store.set(won(text)); },
  lessonDone(lessonId: string) {
    if (!user.get().sample && !store.get().lessons.includes(lessonId)) store.set({ lessons: [...store.get().lessons, lessonId], ...won(`שיעור: ${findLesson(lessonId).title}`) });
  },
  setFocus(stepId: string) { store.set({ focus: { date: isoDay(), id: stepId } }); },
  // the answers changed, so today's task is chosen again from them, unless today is already done
  repick() { if (!store.get().days.includes(isoDay())) store.set({ focus: undefined }); },
  // the first look of the day keeps where the last one started, for "מה השתנה מאז אתמול"
  opened(stepsDone: number) {
    const { visit } = store.get();
    if (visit?.date !== isoDay()) store.set({ visit: { date: isoDay(), start: stepsDone, before: visit && { date: visit.date, start: visit.start } } });
  },
  celebrated(ids: string[]) { store.set({ celebrated: [...store.get().celebrated, ...ids] }); },
  reset: store.reset,
};

// ---- hooks ----
export function useLeads(): Lead[] {
  const m = store.useStore();
  return useUser().sample ? demo.leads : m.leads;
}
export function usePracticeDone() { const { done } = store.useStore(); return (id: string) => !!done[`p-${id}`]; }
export const useLessonsDone = () => store.useStore().lessons;
export function useMeetings(): Meeting[] {
  const m = store.useStore();
  return useUser().sample ? demo.meetings : m.meetings;
}

// the small wins, newest first, and how many of them are from the last seven days
export function useWins() {
  const { wins } = store.useStore();
  const week = shift(isoDay(), -6);
  return { wins, thisWeek: wins.filter(w => w.date >= week).length };
}
// was active before, and then three quiet days or more
export function useQuiet() {
  const { days } = store.useStore();
  const last = [...days].sort().pop();
  return !!last && last <= shift(isoDay(), -4);
}

export function useStreak() {
  const m = store.useStore();
  if (useUser().sample) return sampleStreak;
  const now = isoDay();
  const has = new Set(m.days);
  const sunday = (iso: string) => shift(iso, -at(iso).getUTCDay());
  let day = has.has(now) ? now : shift(now, -1);
  let days = 0;
  // one day off in a week does not break the streak (and is not counted in it)
  const off = new Set<string>();
  for (; ; day = shift(day, -1)) {
    if (has.has(day)) days += 1;
    else if (!off.has(sunday(day)) && has.has(shift(day, -1))) off.add(sunday(day));
    else break;
  }
  const todayIndex = at(now).getUTCDay();
  return { days, todayIndex, freezes: off.has(sunday(now)) ? 0 : 1, week: Array.from({ length: 7 }, (_, i) => has.has(shift(now, i - todayIndex))) };
}

export function useMoney() {
  const m = store.useStore();
  const path = usePath();
  if (useUser().sample) return { months: sample.income, now: sample.income[sample.income.length - 1], goal: sample.goal.monthly as number | undefined, by: sample.goal.by as string | undefined, entries: [] as Income[] };
  const cur = at(isoDay());
  const list = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth() - 4 + i, 1));
    const key = d.toISOString().slice(0, 7);
    return { month: months[d.getUTCMonth()], total: m.income.filter(x => x.date.startsWith(key)).reduce((s, x) => s + x.sum, 0), current: i === 4 };
  });
  return { months: list, now: list[4], goal: goalSum(path.goal), by: undefined, entries: m.income };
}

// steps forward since the day before (or since the last visit), and the words for it
export function useSince(stepsDone: number) {
  const { visit } = store.useStore();
  const { sample: isSample } = useUser();
  if (!visit?.before || isSample) return undefined;
  const steps = stepsDone - visit.before.start;
  return steps > 0 ? { steps, from: visit.before.date === shift(isoDay(), -1) ? "מאז אתמול" : "מאז הביקור הקודם" } : undefined;
}

// the one task of today: chosen once a day, so finishing it is really finishing. done: finished today, tomorrow's waits.
export function useFocus() {
  const { focus } = store.useStore();
  return focus?.date === isoDay() ? focus.id : undefined;
}

// what was reached and not celebrated yet: a stage first, then a milestone. ids: everything one celebration covers
export type Reached = { ids: string[]; mark: string; eyebrow: string; title: string; line: string };
const sameSeal: Record<string, string> = { j8: "m3", j9: "m6" };
export function useReached(): Reached | undefined {
  const { celebrated } = store.useStore();
  const { stages, milestones } = useJourney();
  const { sample: isSample } = useUser();
  if (isSample) return undefined;
  const i = stages.findIndex(s => !celebrated.includes(s.id) && s.steps.every(x => x.done));
  if (i >= 0) {
    const s = stages[i];
    const next = stages[i + 1];
    return { ids: [s.id, ...(sameSeal[s.id] ? [sameSeal[s.id]] : [])], mark: String(i + 1), eyebrow: `שלב ${i + 1} הושלם`, title: s.steps[s.steps.length - 1].title, line: next ? `נפתח השלב הבא: ${next.title}` : "כל הדרך מאחוריך." };
  }
  const m = milestones.find(x => x.date && !celebrated.includes(x.id));
  return m && { ids: [m.id], mark: m.mark, eyebrow: "ציון דרך חדש", title: m.title, line: m.hint };
}

// ---- the path ----
// The ten stages come from data/training.ts; the answers decide which are optional and what comes first.
export function buildStages(a: PathAnswers, done: Record<string, string> = {}, lessonsDone: string[] = [], filled: ReturnType<typeof portfolio.get>["filled"] = {}): Stage[] {
  const first = firstStage[a.start];
  const start = firstTask(a);
  const stuck = start.lessonId;
  const optional = optionalStages(a);
  // when the first task was brought forward from a later stage, it says so, and where the path goes on after it: otherwise the
  // task of today and the path seem to contradict each other (Shiriel, 24.12.2026)
  const from = stageOf(stuck)?.number;
  const why = from && from !== first + 1 ? `${start.why} זה שיעור משלב ${from}, שהקדמנו בשבילך. אחריו ממשיכים לפי הסדר, משלב ${first + 1}.` : start.why;
  return training.map((p, i) => {
    // what is most stuck comes first, and from there the stages go on in their order
    const order = i === first ? [stuck, ...p.core.filter(x => x !== stuck)] : p.core.filter(x => x !== stuck);
    const steps: JourneyStep[] = [];
    for (const entry of order) {
      const [kind, rest] = entry[1] === ":" ? [entry[0], entry.slice(2)] : ["l", entry];
      const stepId = `${p.id}-${rest}`;
      if (kind === "l") {
        const l = findLesson(rest);
        steps.push({ id: stepId, kind: "lesson", title: l.title, lessonId: rest, minutes: Math.max(1, Math.round(l.chapters.reduce((s, ch) => s + ch.video, 0) / 60)), done: lessonsDone.includes(rest), first: rest === stuck ? why : undefined });
      } else if (kind === "p") {
        steps.push({ id: stepId, kind: "practice", title: rest === "talk" ? "סימולציה: שיחת אבחון עם בעל עסק" : `להחליט: ${findDrill(rest)!.title}`, href: rest === "talk" ? "/simulation" : `/drill/${rest}`, minutes: 4, done: !!done[`p-${rest}`] });
      } else if (kind === "a") {
        const asset = findAsset(rest)!;
        steps.push({ id: stepId, kind: "asset", title: asset.title, href: `/asset/${rest}`, done: isReady(asset.id, filled) });
      } else if (kind === "t") {
        steps.push({ id: stepId, kind: "task", title: rest, done: !!done[stepId] });
      } else {
        steps.push({ id: `${p.id}-m`, kind: "milestone", title: rest, done: !!done[`${p.id}-m`] || (i < coreStages - 1 && steps.every(s => s.done)) });
      }
    }
    return { id: p.id, title: p.title, promise: p.promise, own: p.own, plan: "base", optional: optional.includes(i), steps };
  });
}

// the sample student is in stage 9, after the first client
const sampleStages: Stage[] = buildStages({ goal: "", start: "zero", stuck: "begin", minutes: 60 }).map((s, i) => ({
  ...s, steps: s.steps.map((x, n) => ({ ...x, done: i < 8 || (i === 8 && n < 2) })),
}));

export function useJourney() {
  const m = store.useStore();
  const answers = usePath();
  const money = useMoney();
  const streak = useStreak();
  const isSample = useUser().sample;
  const { filled } = portfolio.useStore();
  const stages = isSample ? sampleStages : buildStages(answers, m.done, m.lessons, filled);
  const open = stages.findIndex(s => !s.optional && s.steps.some(x => !x.done));
  const current = open < 0 ? stages.length - 1 : open;
  // what counts: the steps from the stage they started in, first only up to the first client
  const inCore = !isSample && current < coreStages;
  const all = stages.slice(0, inCore ? coreStages : undefined).filter(s => !s.optional).flatMap(s => s.steps);
  const earned = (mId: string): string | undefined => {
    const step = (k: string) => m.done[k] && m.done[k].split("-").reverse().slice(0, 2).join(".");
    const reached = (ok: boolean) => (ok ? "הושג" : undefined);
    const best = Math.max(...money.months.map(x => x.total));
    return ({
      m1: step("j5-לפנות לעסק אחד מהרשימה, עם מה שכבר בנית") || step("j8-לשלוח 5 הודעות ראשונות"), m2: step("j8-לקיים שיחת היכרות אחת"), m3: step("j8-m"), m4: reached(best >= 1000), m5: reached(streak.days >= 7),
      m6: step("j9-m"), m7: reached(streak.days >= 30), m8: reached(best >= 5000), m9: reached(best >= 10000),
    } as Record<string, string | undefined>)[mId] || undefined;
  };
  // the sample's hints are about the sample student ("one more client"); a new user gets neutral ones
  const neutral: Record<string, string> = { m6: "שלושה שעובדים איתך כל חודש", m8: "הכנסה חודשית של ₪5,000" };
  const milestones: Milestone[] = isSample ? sample.milestones : sample.milestones.map(x => ({ ...x, hint: neutral[x.id] ?? x.hint, date: earned(x.id) }));
  return {
    stages, current, stage: stages[current], milestones, allDone: stages.flatMap(x => x.steps).filter(x => x.done).length, stepsDone: all.filter(s => s.done).length, stepsTotal: all.length,
    lessonsDone: isSample ? demo.courses.reduce((s, k) => s + k.done, 0) : m.lessons.length,
    inCore, assetsReady: assets.filter(x => isReady(x.id, filled)).length, assetsTotal: assets.length,
    doneToday: m.days.includes(isoDay()),
  };
}
