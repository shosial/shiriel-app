// The end of every guide (Shiriel, 26.12.2026): three personal questions. The answers are the proof and the next content, so the
// message says whether they may be published, and the default is no. Nothing is kept or sent here: the button opens WhatsApp
// with the text, and the user sends it there. The same questions, in the plural, close the free guides (shosial/landing, story.js).
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Linking from "expo-linking";
import { Button, Buttons, Field, Fields } from "@/components/form";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { shirielPhone, whatsappUrl } from "@/data/links";
import { storyQuestions, storyText } from "@/data/story";

export function Story({ guide }: { guide: string }) {
  const c = useColors();
  const [answers, setAnswers] = useState<string[]>([]);
  const [share, setShare] = useState(false);
  const ready = answers.some(a => a?.trim());
  return (
    <View style={{ gap: 14 }}>
      <Fields header="שלוש שאלות משיריאל" footer="אפשר לענות גם רק על אחת. התשובות לא נשמרות כאן, ונשלחות רק אחרי לחיצה על שליחה בוואטסאפ.">
        {storyQuestions.map((q, i) => (
          <Field key={q.q} label={q.q} placeholder={q.hint} multiline last={i === storyQuestions.length - 1}
            onChange={v => setAnswers(a => storyQuestions.map((_, n) => (n === i ? v : a[n] ?? "")))} />
        ))}
      </Fields>
      <Pressable onPress={() => setShare(!share)} accessibilityRole="checkbox" accessibilityState={{ checked: share }}
        style={{ flexDirection: "row", gap: 12, alignItems: "center", paddingHorizontal: 24, minHeight: 44 }}>
        <Icon sf={share ? "checkmark.circle.fill" : "circle"} md={share ? "check_circle" : "radio_button_unchecked"} size={22} color={share ? c.accent : c.tertiaryLabel} />
        <Text style={[type.callout as any, { flex: 1, color: c.label, writingDirection: "rtl" }]}>אפשר לפרסם את התשובות שלי, בלי השם שלי</Text>
      </Pressable>
      <View style={{ opacity: ready ? 1 : 0.45 }}>
        <Buttons>
          <Button flex title="לשלוח לשיריאל בוואטסאפ" sf="message" md="chat"
            onPress={() => { if (ready) Linking.openURL(whatsappUrl(storyText(guide, answers, share), shirielPhone)); }} />
        </Buttons>
      </View>
    </View>
  );
}
