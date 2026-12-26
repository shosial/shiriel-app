// "עוד כלים": the smaller business tools, under "הלקוחות שלי".
import { botsOpen } from "@/data/held";
import { Section, Row } from "@/components/grouped-list";

export function Tools() {
  return (
    <Section header="עוד כלים">
      <Row title="מאתר עסקים שצריכים אותך" subtitle="איך מוצאים את העסקים הראשונים לפנות אליהם" href="/finder" />
      <Row title="ניהול הלקוחות שלי" subtitle="כל הלקוחות במקביל: מה מחכה לך ומה ללקוחות" href="/clients" />
      <Row title="תבניות הודעות ללקוחות" subtitle="הודעה מוכנה לכל רגע, נשלחת בוואטסאפ" href="/templates" />
      <Row title="נושא השבוע" subtitle="דף מעקב: מרעיון חם ועד סרטון ומספרים" href="/week" />
      {botsOpen ? <Row title="הבוט שלי" subtitle="שיחות מוכנות למאניצ׳אט, לתגובות ולהודעות" href="/bots" /> : null}
      <Row title="המערכות שלי" subtitle="תבניות לבחירת משימה לסוכן, ולמערכת בעסק" href="/systems" />
      <Row title="הנחיות מוכנות ל-AI" subtitle="לעבודה, לקרוסלות, ולתכנון השבוע והבית" href="/prompts" />
      <Row title="יומן ושיחות שקבעתי" href="/calendar" />
      <Row title="קישור לקביעת פגישות" href="/booking" />
      <Row title="חוזים, הצעות מחיר וחתימות" href="/contracts" />
      <Row title="חשבוניות" href="/invoices" />
      <Row title="סטודיו תוכן" subtitle="[תדברי|תדבר|מדברים] כמה דקות, מקבלים תכנים בסגנון שלך" href="/studio" />
      <Row title="הסגנון שלי" subtitle="הקול של העסק שלך ושל כל לקוח" href="/style" />
    </Section>
  );
}
