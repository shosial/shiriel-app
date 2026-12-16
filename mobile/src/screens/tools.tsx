// "All tools": the screens that used to sit under the "more" tab, now a section on the overview.
import { Section, Row } from "@/components/grouped-list";

export function Tools({ withMoney = true }: { withMoney?: boolean }) {
  return (
    <Section header="כל הכלים">
      {withMoney ? <Row title="הכסף שלי" subtitle="הכנסה מול היעד, ומי עוד צריך לשלם" href="/money" /> : null}
      <Row title="ציוני דרך" subtitle="מה כבר השגת בדרך" href="/milestones" />
      <Row title="החבילה שלי" href="/plans" />
      <Row title="סטודיו תוכן" subtitle="מדברים כמה דקות, מקבלים תכנים בסגנון שלך" href="/studio" />
      <Row title="הסגנון שלי" subtitle="הקול של העסק שלך ושל כל לקוח" href="/style" />
      <Row title="יומן ושיחות שקבעתי" href="/calendar" />
      <Row title="חוזים, הצעות מחיר וחתימות" href="/contracts" />
      <Row title="קישור לקביעת פגישות" href="/booking" />
      <Row title="ניהול הלקוחות שלי" subtitle="כל הלקוחות במקביל: מה מחכה לך ומה ללקוחות" href="/clients" />
      <Row title="תבניות הודעות ללקוחות" subtitle="הודעה מוכנה לכל רגע, נשלחת בוואטסאפ" href="/templates" />
      <Row title="חשבוניות" href="/invoices" />
      <Row title="מעקב (רק לך כמנהלת)" subtitle="משתמשות, תור ניתוחים וגיבויים" href="/admin" />
      <Row title="הגדרות" href="/settings" />
    </Section>
  );
}
