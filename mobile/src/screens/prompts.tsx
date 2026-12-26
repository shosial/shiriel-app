// "הנחיות מוכנות": a list by subject, and one prompt to fill in and copy (data/prompts.ts), each with its lesson.
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Note } from "@/components/form";
import { Kit } from "@/components/kit";
import { promptGroups, prompts as all } from "@/data/prompts";
import { isOpen } from "@/data/held";
import { findLesson } from "@/data/lessons";

const prompts = all.filter(p => isOpen(p.lessonId));

export function Prompts() {
  return (
    <Screen back title="הנחיות מוכנות" subtitle="[תמלאי|תמלא|ממלאים] כמה פרטים, [תעתיקי|תעתיק|מעתיקים], [והדביקי|והדבק|ומדביקים] בכלי ה-AI שנוח לך.">
      {promptGroups.map(g => (
        <Section key={g.key} header={g.label}>
          {prompts.filter(p => p.group === g.key).map(p => <Row key={p.id} title={p.title} subtitle={p.line} href={`/prompt/${p.id}`} />)}
        </Section>
      ))}
    </Screen>
  );
}

export function PromptScreen({ id }: { id: string }) {
  const p = prompts.find(x => x.id === id);
  if (!p) return <Screen back title="לא נמצא"><Note>ההנחיה הזאת לא קיימת.</Note></Screen>;
  const lesson = findLesson(p.lessonId);
  return (
    <Screen back title="הנחיה מוכנה" subtitle="מה שכתוב עם קו ריק משלימים אחרי שמדביקים.">
      <Kit bot={p} checks={p.checks} stepsTitle="מה מעתיקים, ומתי" checksTitle="לפני שמסיימים" />
      <Section header="איך עושים את זה">
        <Row title={lesson.title} subtitle={lesson.teaser} sf="book" md="menu_book" href={`/lesson/${p.lessonId}`} />
        {p.id === "p-home" ? <Row title="המנהל הפיננסי" subtitle="[תרשמי|תרשום|לרשום] הוצאות, [ותראי|ותראה|ולראות] כמה נשאר" sf="shekelsign" md="payments" href="/finance" /> : null}
        <Row title="כל ההנחיות" sf="list.bullet" md="list" href="/prompts" />
      </Section>
    </Screen>
  );
}
