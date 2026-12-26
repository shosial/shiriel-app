// What the financial manager needs to know once. Only the kind of business is a must; everything else may stay empty.
// Saved as it is typed. A number that cannot be read is not saved, and the screen says so.
import { useState } from "react";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Button, Buttons, Done, Field, Fields, Note } from "@/components/form";
import { Choice, Notice } from "@/components/finance-parts";
import { books, useBooks } from "@/data/books";
import { isoDay, monthName } from "@/data/mine";
import { useUser } from "@/data/user";
import { kindLabel, readNumber, tax, unverified, type Kind, type Settings } from "@/data/finance";

const aboutKind: Record<Kind, string> = {
  free: "עוסק פטור: בלי מע״מ, עד תקרה שנתית. נעקוב כאן כמה נשאר עד התקרה.",
  reg: "עוסק מורשה: [תגבי|תגבה|גובים] מע״מ [ותעבירי|ותעביר|ומעבירים] אותו. כל הסכומים כאן נכתבים בלי מע״מ, והוא מחושב בנפרד.",
  none: "אפשר לתכנן כבר עכשיו. לפני שגובים כסף [פתחי|פתח|פותחים] תיק במע״מ, במס הכנסה ובביטוח לאומי.",
};
const plain: { key: keyof Settings; label: string; hint: string; percent?: boolean }[] = [
  { key: "pay", label: "המשכורת שלך מהעסק, בחודש", hint: "סכום קבוע, לפי חודש חלש" },
  { key: "perHour", label: "כמה חשוב לך שיישאר לשעת עבודה", hint: "אחרי הוצאות, לפני מסים" },
  { key: "cushion", label: "כמה כסף שמור בצד לחודשים חלשים", hint: "₪" },
];
const taxes: typeof plain = [
  { key: "salary", label: "משכורת ברוטו בחודש, מעבודה אחרת", hint: "לפני הורדות. אין? [תשאירי|תשאיר|משאירים] ריק" },
  { key: "points", label: "נקודות זיכוי במס", hint: `${tax.points}, הבסיס. לנשים חצי נקודה נוספת` },
  { key: "taxShare", label: "אחוז למס ולביטוח לאומי, מרואה החשבון", hint: "ריק? נעריך לבד", percent: true },
  { key: "pensionShare", label: "אחוז מהרווח לפנסיה", hint: "ריק? המינימום שהחוק מבקש", percent: true },
  { key: "studyShare", label: "אחוז מהרווח לקרן השתלמות", hint: "בחירה, לא חובה. למשל 4.5", percent: true },
];
const whatIf: typeof plain = [
  { key: "yearIncome", label: "הכנסה צפויה לשנה", hint: "ריק? לפי הקצב שלך" },
  { key: "yearCosts", label: "הוצאות עסק צפויות לשנה", hint: "ריק? לפי הקצב שלך" },
];

export function FinanceSettings() {
  const router = useRouter();
  const { settings: s } = useBooks(false);
  const { sample } = useUser();
  const [wrong, setWrong] = useState<string>();
  const year = isoDay().slice(0, 4), thisMonth = Number(isoDay().slice(5, 7));
  const save = (f: (typeof plain)[number]) => (v: string) => {
    const n = readNumber(v);
    if (v.trim() && (n === undefined || (f.percent && n > 100))) return setWrong(`״${f.label}״: כאן [תכתבי|תכתוב|כותבים] מספר בלבד. בינתיים לא נשמר.`);
    setWrong(undefined);
    books.settings({ [f.key]: n === undefined ? undefined : f.percent ? n / 100 : n });
  };
  const fields = (list: typeof plain) => list.map((f, i) => {
    const v = s[f.key] as number | undefined;
    return <Field key={f.key} label={f.label} placeholder={f.hint} value={v === undefined ? "" : String(f.percent ? Number((v * 100).toFixed(2)) : v)} onChange={save(f)} last={i === list.length - 1} />;
  });
  if (sample) return <Screen back title="הגדרות הכסף"><Note>עכשיו רואים את הדוגמה. כדי למלא את ההגדרות שלך, [תכבי|תכבה|מכבים] את ״לראות דוגמה מלאה״ בהגדרות האפליקציה.</Note></Screen>;
  return (
    <Screen back title="הגדרות הכסף" subtitle="[תמלאי|תמלא|ממלאים] פעם אחת. חסר מספר? [תשאירי|תשאיר|משאירים] ריק.">
      <Choice label="איזה עסק יש לך?" options={(Object.keys(kindLabel) as Kind[]).map(key => ({ key, label: kindLabel[key] }))} value={s.kind} onChange={kind => books.settings({ kind })} />
      {s.kind ? <Note>{aboutKind[s.kind]}</Note> : null}
      <Choice label="מתי העסק נפתח?" value={!s.opened || s.opened.startsWith(year) ? s.opened : "before"}
        options={[{ key: "before", label: `לפני ${year}` }, ...Array.from({ length: thisMonth }, (_, i) => { const key = `${year}-${String(i + 1).padStart(2, "0")}`; return { key, label: monthName(key) }; })]}
        onChange={v => books.settings({ opened: v })} />
      {!s.opened ? <Note>עוד לא נבחר, אז החישוב מתחיל מהחודש הראשון שנרשם בו משהו.</Note>
        : !s.opened.startsWith(year) ? <Note>העסק פתוח מתחילת השנה? כדי שהחישוב יהיה נכון, [תרשמי|תרשום|רושמים] גם את ההכנסות מהחודשים הקודמים, או [כתבי|כתוב|כותבים] למטה הכנסה צפויה לשנה.</Note> : null}
      <Fields header="היעדים שלך">{fields(plain)}</Fields>
      <Fields header="מסים והפרשות" footer="חיילים משוחררים, הורים ואחרים יכולים לקבל עוד נקודות זיכוי. [שאלי|שאל|שואלים] רואה חשבון.">{fields(taxes)}</Fields>
      <Fields header="מה היה קורה אם" footer="כאן אפשר לשחק עם מספרים. ריקים? החישוב חוזר לקצב האמיתי.">{fields(whatIf)}</Fields>
      <Done text={wrong ? undefined : "נשמר לבד, תוך כדי כתיבה"} />
      {wrong ? <Notice title="רגע">{wrong}</Notice> : null}
      <Buttons><Button flex title="סיימתי" onPress={() => (router.canGoBack() ? router.back() : router.replace("/finance"))} /></Buttons>
      <Notice title="חשוב לדעת">{unverified}</Notice>
    </Screen>
  );
}
