import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { calls } from "@/data/demo";
import { Empty } from "@/components/empty";
import { useUser } from "@/data/user";

export function Calls() {
  const c = useColors();
  if (!useUser().sample) {
    return (
      <Screen back title="שיחות מכירה">
        <Empty sf="phone" md="call" title="עוד אין שיחות" line="אחרי שיחת המכירה הראשונה [העלי|העלה|מעלים] לכאן את ההקלטה, [ותקבלי|ותקבל|ומקבלים] ניתוח: מה עבד, איפה נתקע, ומה לשאול בפעם הבאה. עד אז, הצעד הראשון הוא להכין שלוש שאלות פתיחה."
          action="להעלות הקלטה" href="/upload" lessonId="sales-1" />
      </Screen>
    );
  }
  return (
    <Screen back title="שיחות מכירה" subtitle="[העלי|העלה|מעלים] הקלטה, ומקבלים ניתוח מלא בפורמט של 8 החלקים.">
      <Section>
        <Row title="העלאת הקלטה חדשה" sf="plus" md="add" href="/upload" />
      </Section>
      <Section header="השיחות שלי">
        {calls.map(call => (
          <Row key={call.id} href={call.status === "done" ? `/call/${call.id}` : undefined} title={call.label} hand
            subtitle={`${call.date} · ${call.duration}`} note={call.result}
            value={call.status === "done" ? "נותחה" : "ממתינה לניתוח…"} valueColor={call.status === "done" ? c.green : c.orange} />
        ))}
      </Section>
    </Screen>
  );
}
