// Settings: profile and brand (her logo and color go on reports and client pages), WhatsApp notifications,
// automatic call recording, Google Drive, data restore, and logging out.
import { useState } from "react";
import { Switch, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Done } from "@/components/form";
import { nightAccents, useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { setAccent, setLook, useAccent, useLook, type Accent } from "@/theme/look";
import { Icon } from "@/components/icon";
import { user, useUser } from "@/data/user";
import { mine } from "@/data/mine";
import { books } from "@/data/books";
import { path } from "@/data/path";
import { usage } from "@/data/usage";
import { portfolio } from "@/data/portfolio";
import { resetSeen } from "@/data/screens";
import { myBots } from "@/data/my-bots";
import { myWeeks } from "@/data/my-weeks";
import { ltr } from "@/data/format";

function Toggle({ title, subtitle, on }: { title: string; subtitle?: string; on?: boolean }) {
  const c = useColors();
  const [v, setV] = useState(!!on);
  return <Row title={title} subtitle={subtitle} accessory={<Switch value={v} onValueChange={setV} trackColor={{ true: c.tint, false: c.tertiaryLabel }} thumbColor="#ffffff" {...({ activeThumbColor: c.onTint } as object)} />} />;
}

export function Settings() {
  const c = useColors();
  const [done, setDone] = useState<string>();
  const [sure, setSure] = useState(false);
  const { sample, name } = useUser();
  return (
    <Screen back title="הגדרות">
      <Section header="נתוני דוגמה" footer="כשזה דלוק, המסכים מראים תלמידה לדוגמה בשם מאיה, כדי לראות איך האפליקציה נראית אחרי כמה חודשים. הנתונים שלך נשמרים בצד.">
        <Row title="לראות דוגמה מלאה" accessory={<Switch value={sample} onValueChange={v => user.set({ sample: v })} trackColor={{ true: c.tint, false: c.tertiaryLabel }} thumbColor="#ffffff" {...({ activeThumbColor: c.onTint } as object)} accessibilityLabel="לראות דוגמה מלאה" />} />
      </Section>
      <LookPicker />
      <Section header="אני והמותג שלי" footer="הלוגו והצבע שלך מופיעים בדוחות, בחוזים ובדפים שהלקוחות רואים.">
        <Row title="השם שלי" value={sample ? "מאיה" : name || "עוד לא נכתב"} />
        <Row title="הלוגו שלי" sf="photo" md="image" value={sample ? "הועלה" : "עוד לא"} valueColor={sample ? c.green : undefined} onPress={() => {}} />
        <Row title="הצבע שלי" value={sample ? "נלקח מהלוגו" : "עוד לא"} onPress={() => {}} />
      </Section>
      <Section header="הודעות בוואטסאפ" footer="ההודעות מגיעות רק בשעות שבחרת, ובלי שמות או טלפונים של הלקוחות שלך.">
        <Toggle title="ניתוח שיחה מוכן" on />
        <Toggle title="תזכורת לפני שיחה" subtitle="יום לפני וחצי שעה לפני" on />
        <Toggle title="ליד חדש מהקמפיינים" on />
        <Toggle title="לקוח חתם, בחר הצעה או אישר תוכן" on />
        <Toggle title="תזכורת לסמן תשלומים (1-3 בחודש)" on />
        <Toggle title="תזכורת לדוחות חודשיים (25-27)" />
        <Row title="שעות הודעות" value={ltr("09:00–20:00")} />
      </Section>
      <Section header="הקלטה אוטומטית של שיחות" footer="מחברים פעם אחת את אפליקציית ההקלטה (Mobile2CRM או CCAgent), וכל שיחה נכנסת לבד. שיחה של פחות מ-45 שניות נשארת אצלך ולא נשלחת לניתוח.">
        <Row title="הקישור האישי שלי" subtitle="סודי, לא לשתף" value="העתקה" valueColor={c.label} onPress={() => setDone("הקישור הועתק")} />
        {sample ? <Row title="שיחות קצרות שלא נשלחו" value="3" onPress={() => {}} /> : null}
        <Row title="אני רוצה עזרה בחיבור" sf="questionmark.circle" md="help" onPress={() => setDone("שלחנו בקשה. נחזור בהקדם")} />
      </Section>
      <Section header="גוגל דרייב">
        <Row title="שמירה לדרייב שלי" subtitle="רק לקבצים שהאפליקציה יוצרת" value={sample ? "מחובר" : "לא מחובר"} valueColor={sample ? c.green : undefined} />
        <Row title="גיליונות משותפים עם לקוחות" subtitle="לידים, תיקונים וגאנט, מסתנכרנים כל 5 דקות" value={sample ? "2" : "0"} onPress={() => {}} />
      </Section>
      <Section header="הנתונים שלי">
        <Row title="שחזור" subtitle="גרסאות קודמות, מחזירים רק מה שחסר" sf="clock.arrow.circlepath" md="history" onPress={() => setDone("לא חסר כלום. הכול שמור")} />
        <Row title={sure ? "ללחוץ שוב כדי למחוק הכול" : "להתחיל מחדש"} subtitle="מוחק מהמכשיר הזה את התשובות, הלידים, ההתקדמות והכסף שנרשם" sf="arrow.counterclockwise" md="restart_alt" valueColor={c.red}
          onPress={() => { if (!sure) return setSure(true); mine.reset(); books.reset(); myBots.reset(); myWeeks.reset(); portfolio.reset(); usage.reset(); resetSeen(); path.reset(); user.reset(); }} />
        <Row title="ייצוא הכול לאקסל" sf="square.and.arrow.down" md="download" onPress={() => {}} />
      </Section>
      <Done text={done} />
      <Section header="המנוי">
        <Row title="המייל שלי" value="נשמר אצלך" />
        <Row title="התנתקות" valueColor={c.red} onPress={() => {}} />
      </Section>
    </Screen>
  );
}

// The look of the app: ink (black and cream, 18.12.2026) or warm (paper and terracotta, 14.12.2026).
function LookPicker() {
  const c = useColors();
  const look = useLook();
  const accent = useAccent();
  const night = (key: Accent, title: string) => (
    <Row title={`לילה, ${title}`} subtitle="שחור ולבן, וצבע אחד לכפתור ולהתקדמות" onPress={() => setAccent(key)}
      accessory={(
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          {look === "night" && accent === key ? <Icon sf="checkmark" md="check" size={18} color={c.tint} weight="bold" /> : null}
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: nightAccents[key] }} />
        </View>
      )} />
  );
  const opt = (key: "ink" | "warm", title: string, sub: string) => (
    <Row title={title} subtitle={sub} onPress={() => setLook(key)}
      accessory={look === key ? <Icon sf="checkmark" md="check" size={18} color={c.tint} weight="bold" /> : undefined} />
  );
  return (
    <Section header="המראה" footer="אפשר להחליף בכל רגע ולהשוות. מראה הלילה תמיד כהה. בשאר, מצב כהה מגיע מהגדרות הטלפון.">
      {opt("ink", "שחור ושמנת", "רקע שמנת, כרטיס שחור לצעד הבא")}
      {opt("warm", "חם ורך", "נייר חם וטרקוטה, כמו קודם")}
      {night("lime", "ליים")}
      {night("gold", "זהב")}
      {night("goldCard", "כרטיס זהב")}
    </Section>
  );
}
