// "המערכות שלי": the five ready pieces of the systems course (data/systems.ts). /systems?kit=agent opens on that piece.
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Kit } from "@/components/kit";
import { systems as all } from "@/data/systems";
import { botsOpen, isOpen } from "@/data/held";
import { findLesson } from "@/data/lessons";

const systems = all.filter(s => isOpen(s.lessonId));

export function Systems() {
  const { kit } = useLocalSearchParams<{ kit?: string }>();
  const [id, setId] = useState(systems.find(s => s.id === kit)?.id ?? systems[0].id);
  const system = systems.find(s => s.id === id) ?? systems[0];
  const lesson = findLesson(system.lessonId);
  return (
    <Screen back title="המערכות שלי" subtitle="תבניות לסוכן ולמערכות בעסק. [תמלאי|תמלא|ממלאים] את הפרטים של העסק, [ותעתיקי|ותעתיק|ומעתיקים].">
      <Segmented value={id} onChange={setId} options={systems.map(s => ({ key: s.id, label: s.tab }))} />
      <Kit bot={system} checks={system.checks} stepsTitle="מה מעתיקים, ולאן" checksTitle="לפני שממשיכים" />
      <Section header="איך עושים את זה">
        <Row title={lesson.title} subtitle={lesson.teaser} sf="book" md="menu_book" href={`/lesson/${system.lessonId}`} />
        {botsOpen ? <Row title="הבוט שלי" subtitle="שיחות מוכנות למאניצ׳אט, לתגובות ולהודעות" sf="text.bubble" md="chat" href="/bots" /> : null}
      </Section>
    </Screen>
  );
}
