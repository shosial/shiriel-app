// "לידים ולקוחות". A new user starts with an empty list that explains the first step; a lead is added in three fields,
// is kept on this device, and opens a real WhatsApp chat (screens/lead-detail.tsx).
import { useState } from "react";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Segmented } from "@/components/segmented";
import { Button, Buttons, Field, Fields, Note } from "@/components/form";
import { Empty } from "@/components/empty";
import { useColors } from "@/theme/colors";
import { shekel, statusLabel } from "@/data/demo";
import { mine, useLeads } from "@/data/mine";
import { useUser } from "@/data/user";

type Filter = "open" | "clients" | "all";

export function Leads() {
  const c = useColors();
  const router = useRouter();
  const leads = useLeads();
  const { sample } = useUser();
  const [filter, setFilter] = useState<Filter>("open");
  const [form, setForm] = useState<{ name: string; business: string; phone: string }>();
  const shown = leads.filter(l => filter === "all" || (filter === "clients" ? l.status === "closed" : !["closed", "lost"].includes(l.status)));
  const save = () => {
    if (!form?.name.trim()) return;
    const id = mine.addLead({ name: form.name.trim(), business: form.business.trim(), phone: form.phone.trim() });
    setForm(undefined);
    router.push(`/lead/${id}`);
  };
  const add = form ? (
    <>
      <Fields header="ליד חדש" footer="נשמר רק במכשיר הזה.">
        <Field label="שם" placeholder="עם מי מדברים" onChange={name => setForm({ ...form, name })} />
        <Field label="העסק" placeholder="למשל: סטודיו פילאטיס" onChange={business => setForm({ ...form, business })} />
        <Field label="טלפון" placeholder="050-0000000" ltr last onChange={phone => setForm({ ...form, phone })} />
      </Fields>
      <Buttons>
        <Button flex title="לשמור" onPress={save} />
        <Button outline title="ביטול" onPress={() => setForm(undefined)} />
      </Buttons>
    </>
  ) : null;
  const openForm = () => setForm({ name: "", business: "", phone: "" });

  if (!leads.length) {
    return (
      <Screen back title="לידים ולקוחות">
        {add ?? <Empty sf="person.badge.plus" md="person_add" title="עוד אין לידים, וזה בסדר"
          line="ליד הוא עסק שהתחלת לדבר איתו. הצעד הראשון: [בחרי|בחר|לבחור] עסק אחד שמוכר לך, [תרשמי|תרשום|לרשום] אותו כאן, [ושלחי|ושלח|ולשלוח] לו הודעה."
          action="להוסיף את העסק הראשון" onPress={openForm} lessonId="acquisition-2" />}
      </Screen>
    );
  }
  return (
    <Screen back title="לידים ולקוחות">
      <Segmented<Filter> value={filter} onChange={setFilter}
        options={[{ key: "open", label: "בתהליך" }, { key: "clients", label: "לקוחות" }, { key: "all", label: "הכול" }]} />
      {shown.length ? (
        <Section header={sample && filter === "clients" ? "תשלום לחודש נובמבר" : undefined}>
          {shown.map(l => (
            <Row key={l.id} href={`/lead/${l.id}`} title={l.name} hand
              subtitle={filter === "clients" && l.price ? `${l.business} · ${shekel(l.price)} לחודש` : [l.business, l.source].filter(Boolean).join(" · ")}
              note={l.next}
              value={l.status === "closed" ? (sample ? (l.paid ? "שולם" : "לא סומן") : "לקוח") : statusLabel[l.status]}
              valueColor={l.status === "closed" && sample ? (l.paid ? c.green : c.orange) : undefined} />
          ))}
        </Section>
      ) : <Note>{filter === "clients" ? "עוד אין לקוחות. כשעסק אומר כן, [תשני|תשנה|משנים] את הסטטוס שלו ל״לקוח״ והוא עובר לכאן." : "אין כרגע לידים בתהליך. עסק אחד חדש ביום מספיק."}</Note>}
      {sample ? null : add ?? <Buttons><Button flex title="ליד חדש" sf="plus" md="add" onPress={openForm} /></Buttons>}
    </Screen>
  );
}
