// Sample data for the team dashboard ("ניהול המערכת"), 17.12.2026. Demo only: the server will fill this from the
// real tables, through the privacy layer (team members see students' progress and requests, never their clients'
// names, phones or private notes).
import type { PlanId } from "./plans";

export type StudentRow = {
  id: string; name: string; plan: PlanId; stage: number; stageProgress: number;
  joined: string; lastActive: string; streak: number; state: "active" | "stuck" | "new" | "away";
  clients: number; calls: number;
};

export const teamStudents: StudentRow[] = [
  { id: "s1", name: "נוי א.", plan: "advanced", stage: 5, stageProgress: 0.4, joined: "אוקטובר", lastActive: "היום", streak: 12, state: "active", clients: 2, calls: 3 },
  { id: "s2", name: "מאיה ל.", plan: "base", stage: 4, stageProgress: 0.6, joined: "אוקטובר", lastActive: "היום", streak: 6, state: "active", clients: 1, calls: 7 },
  { id: "s3", name: "עדי כ.", plan: "base", stage: 2, stageProgress: 0.3, joined: "נובמבר", lastActive: "לפני 9 ימים", streak: 0, state: "away", clients: 0, calls: 1 },
  { id: "s4", name: "רון ש.", plan: "personal", stage: 3, stageProgress: 0.8, joined: "נובמבר", lastActive: "אתמול", streak: 3, state: "active", clients: 1, calls: 2 },
  { id: "s5", name: "ליה ב.", plan: "advanced", stage: 3, stageProgress: 0.1, joined: "נובמבר", lastActive: "לפני 4 ימים", streak: 0, state: "stuck", clients: 0, calls: 0 },
  { id: "s6", name: "תומר ג.", plan: "base", stage: 1, stageProgress: 0.5, joined: "השבוע", lastActive: "היום", streak: 2, state: "new", clients: 0, calls: 0 },
  { id: "s7", name: "שיר ד.", plan: "advanced", stage: 1, stageProgress: 0.2, joined: "השבוע", lastActive: "היום", streak: 1, state: "new", clients: 0, calls: 0 },
];

export const stateLabel: Record<StudentRow["state"], string> = { active: "פעיל", stuck: "נתקע", new: "חדש", away: "לא נכנס" };

export const kpis = [
  { id: "active", label: "תלמידים פעילים", value: "31", sub: "מתוך 38", href: "students" },
  { id: "new", label: "הצטרפו השבוע", value: "4", sub: "2 מקמפיין, 2 מהמלצה", href: "students" },
  { id: "waiting", label: "מחכים לתשובה", value: "5", sub: "3 שאלות, 2 ניתוחים", href: "requests" },
  { id: "income", label: "הכנסות בדצמבר", value: "₪13,036", sub: "יעד ₪15,000", href: "payments" },
] as const;

// how many students are on each stage of the path (where they stop)
export const stageCounts = [6, 7, 9, 8, 5, 2, 1];

export const requests = [
  { id: "r1", kind: "שאלה למנטור", who: "נוי א.", text: "כמה לגבות על ניהול סושיאל ראשון?", when: "לפני 40 דק׳", urgent: true },
  { id: "r2", kind: "ניתוח שיחה", who: "מאיה ל.", text: "שיחה 7 · 34:02", when: "לפני שעתיים", urgent: false },
  { id: "r3", kind: "ניתוח שיחה", who: "נוי א.", text: "שיחה 3 · 22:15", when: "אתמול", urgent: false },
  { id: "r4", kind: "שאלה למנטור", who: "רון ש.", text: "הלקוח רוצה חוזה לשלושה חודשים, מה לשים לב?", when: "אתמול", urgent: false },
  { id: "r5", kind: "עזרה בחיבור הקלטה", who: "עדי כ.", text: "ביקשה שיחזרו אליה", when: "לפני יומיים", urgent: false },
];

export const payments = [
  { id: "p1", who: "שיר ד.", plan: "advanced" as PlanId, amount: 327, date: "16.12", state: "שולם" },
  { id: "p2", who: "תומר ג.", plan: "base" as PlanId, amount: 127, date: "15.12", state: "שולם" },
  { id: "p3", who: "ליה ב.", plan: "advanced" as PlanId, amount: 327, date: "14.12", state: "נכשל, נשלחה תזכורת" },
  { id: "p4", who: "רון ש.", plan: "personal" as PlanId, amount: 1997, date: "10.12", state: "שולם" },
];

export const team = [
  { id: "t1", name: "שיריאל", role: "מנהלת", sees: "הכול, דרך שכבת הפרטיות" },
  { id: "t2", name: "מנטור (יצורף)", role: "מנטור", sees: "שאלות ותלמידים שלו" },
];
