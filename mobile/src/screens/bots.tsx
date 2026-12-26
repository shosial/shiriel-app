// "הבוט שלי": three ready ManyChat conversations (data/bots.ts). Pick one, fill in a few details, and copy every message.
import { useState } from "react";
import { Linking } from "react-native";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Note } from "@/components/form";
import { Kit } from "@/components/kit";
import { botsOpen } from "@/data/held";
import { botChecks, bots } from "@/data/bots";

export function Bots() {
  const [id, setId] = useState(bots[0].id);
  const bot = bots.find(b => b.id === id) ?? bots[0];
  if (!botsOpen) return <Screen back title="הבוט שלי"><Note>השיחות המוכנות למאניצ׳אט עוד בהכנה.</Note></Screen>;
  return (
    <Screen back title="הבוט שלי" subtitle="שיחות מוכנות למאניצ׳אט. [תמלאי|תמלא|ממלאים] כמה פרטים, [ותעתיקי|ותעתיק|ומעתיקים].">
      <Segmented value={id} onChange={setId} options={bots.map(b => ({ key: b.id, label: b.tab }))} />
      <Kit bot={bot} checks={botChecks} stepsTitle="השיחה, לפי הסדר" checksTitle="לפני שמפעילים">
        {bot.installLink
          ? <Buttons><Button flex title="התקנה במאניצ׳אט" onPress={() => Linking.openURL(bot.installLink!)} /></Buttons>
          : <Note>בינתיים [תעתיקי|תעתיק|מעתיקים] כל הודעה למאניצ׳אט. קישור שמתקין הכול בלחיצה, וצילומי מסך של כל שלב, עוד בהכנה.</Note>}
      </Kit>
      <Section header="איך עושים את זה">
        <Row title="הבוט הראשון שלך" subtitle="השיעור: מחברים, בונים, משנים ובודקים" sf="book" md="menu_book" href="/lesson/organic-7" />
        <Row title="המדריך המלא למאניצ׳אט" subtitle="מה מותר, כמה זה עולה, ומה מודדים" sf="list.bullet" md="list" href="/guide/manychat" />
      </Section>
    </Screen>
  );
}
