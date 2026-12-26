// The financial manager as a file: the business dashboard as a spreadsheet to download, with a short explanation (approved by Shiriel, 24.12.2026).
// The files are built by scripts/business-dashboard.py. What is written in them stays with the student, never on our side.
import { Linking, View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons } from "@/components/form";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { businessFile } from "@/data/links";

const inside = [
  ["כמה באמת שלי", "כמה מכל תשלום הולך למסים, לפנסיה ולחיסכון, וכמה נשאר"],
  ["העסק והבית ביחד", "הוצאות אישיות, משכורת ממקום אחר, וכמה העסק צריך להכניס"],
  ["רווח ותמחור", "אם העסק מרוויח, ומה המחיר הכי נמוך שכדאי לבקש"],
  ["קמפיינים", "כמה עלה כל לקוח, ואם להמשיך או לעצור"],
];
const steps = [
  ["[פתחי|פתח|פותחים] את ״הגדרות״", "[בחרי|בחר|בוחרים] עוסק פטור או מורשה, והקובץ מתאים את עצמו"],
  ["[תרשמי|תרשום|רושמים] כשזה קורה", "תשלום, הוצאה, שעות. שורה אחת בכל פעם"],
  ["פעם בחודש, חצי שעה", "[פתחי|פתח|פותחים] את ״לוח בקרה״ ורואים מה הצעד הבא"],
];

export function BusinessFile() {
  const c = useColors();
  return (
    <Screen back title="המנהל הפיננסי, כקובץ" subtitle="אותם חישובים כמו באפליקציה, למי שנוח לעבוד באקסל. מה שנכתב כאן ומה שנכתב בקובץ לא מתחברים.">
      <Buttons><Button flex title="להוריד קובץ ריק" sf="arrow.down.circle" md="download" onPress={() => Linking.openURL(businessFile.empty)} /></Buttons>
      <Buttons><Button flex outline title="לראות קודם דוגמה מלאה" onPress={() => Linking.openURL(businessFile.example)} /></Buttons>
      <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 16, borderCurve: "continuous", padding: 16, gap: 4 }}>
        <Text style={[type.headline as any, { color: c.onSoft }]}>חשוב לדעת לפני שמתחילים</Text>
        <Text style={[type.callout as any, { color: c.onSoft, writingDirection: "rtl" }]}>מספרי הפנסיה וקרן ההשתלמות בקובץ עוד מחכים לאימות מול מקור רשמי ורואה חשבון. גם המס הוא הערכה, לפי מספרי 2026. לפני שמשלמים או מפקידים, [בדקי|בדוק|בודקים] עם רואה חשבון.</Text>
      </View>
      <Section header="מה יש בקובץ">{inside.map(([title, line]) => <Row key={title} title={title} subtitle={line} />)}</Section>
      <Section header="איך מתחילים" footer="זה קובץ אקסל, והכי נוח למלא אותו במחשב. בדוגמה, הלקוחות והמספרים מומצאים. מה שכותבים בקובץ נשאר אצלך.">
        {steps.map(([title, line], i) => <Row key={title} title={`${i + 1}. ${title}`} subtitle={line} />)}
      </Section>
      <Section header="לפני שממלאים">
        <Row title="[תמלאי|תמלא|למלא] באפליקציה, בלי קובץ" subtitle="המנהל הפיננסי, בטלפון" sf="shekelsign" md="payments" href="/finance" />
        <Row title="לאן הולך כל שקל" subtitle="השיעור שמסביר למה מפרישים לכל דבר" sf="play.circle" md="play_circle" href="/lesson/finance-7" />
        <Row title="בדיקת קמפיין" subtitle="תשובה מהירה, בטלפון" sf="chart.bar" md="bar_chart" href="/tool/campaign-check" />
      </Section>
    </Screen>
  );
}
