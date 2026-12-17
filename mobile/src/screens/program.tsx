// "תכנית הליווי": the 8 meetings of the mentoring program, each with what it is for and the lessons that go with it.
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { meetingLessons, meetings } from "@/data/program";
import { player } from "./lesson/player";

export function Program() {
  const router = useRouter();
  const count = meetings.reduce((n, m) => n + m.lessonIds.length, 0);
  return (
    <Screen back title="תכנית הליווי" subtitle={`${meetings.length} מפגשים, ולכל מפגש השיעורים שלו באפליקציה · ${count} שיעורים`}>
      {meetings.map(m => (
        <Section key={m.number} header={`מפגש ${m.number} · ${m.title}`} footer={[m.goal, m.format, m.note].filter(Boolean).join(" · ")}>
          {meetingLessons(m).map(l => (
            <Row key={l.id} title={l.title} subtitle={l.course}
              onPress={() => { player.setForm("video"); router.push(`/lesson/${l.id}`); }} />
          ))}
          {m.extra ? <Row title={m.extra.title} subtitle={m.extra.subtitle} href={m.extra.href} /> : null}
        </Section>
      ))}
    </Screen>
  );
}
