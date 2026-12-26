// "עזרה", always in the same corner of the top bar: opens the Si helper over the current screen, already knowing which screen
// it is. What one does here, what to do when stuck, the next step on the path, and from there on to a free question.
// Also the one-sentence explanation that shows the first time a screen opens. The words are in data/screens.ts.
import { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { Text } from "@/components/text";
import { usePathname, useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Press } from "./press";
import { Icon } from "./icon";
import { Button } from "./form";
import { Section, Row } from "./grouped-list";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { markSeen, screenInfo, useSeen } from "@/data/screens";
import { findLesson } from "@/data/lessons";
import { useJourney } from "@/data/mine";
import { useUser } from "@/data/user";

export function HelpButton() {
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Press label="עזרה" onPress={() => setOpen(true)}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, height: 40, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: c.separator, backgroundColor: c.cell }}>
          <Icon sf="questionmark.circle" md="help" size={20} color={c.label} />
          <Text style={{ fontFamily: font.medium, fontSize: 16, color: c.label }}>עזרה</Text>
        </View>
      </Press>
      {open ? <HelpSheet onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function HelpSheet({ onClose }: { onClose: () => void }) {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const info = screenInfo(usePathname());
  const { stage } = useJourney();
  const next = stage.steps.find(s => !s.done);
  const [stuck, setStuck] = useState(false);
  const go = (href: Href) => { onClose(); router.push(href); };
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      {/* a modal is drawn outside the root view, so the direction is set again here */}
      <View style={{ flex: 1, justifyContent: "flex-end" }} {...({ lang: "he", dir: "rtl" } as object)}>
        <Pressable accessibilityLabel="סגירה" onPress={onClose} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,20,18,0.45)" }} />
        <View style={{ backgroundColor: c.groupedBackground, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "86%", width: "100%", maxWidth: 680, alignSelf: "center" }}>
          <ScrollView contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 24, gap: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 }}>
              <View style={{ gap: 2, flex: 1 }}>
                <Text style={[type.title2 as any, { color: c.label }]}>העוזר של Si</Text>
                {info ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{`עזרה במסך ״${info.name}״`}</Text> : null}
              </View>
              <Press label="לסגור את העזרה" onPress={onClose}>
                <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}><Icon sf="xmark" md="close" size={24} color={c.label} /></View>
              </Press>
            </View>
            {info ? <Text style={[type.body as any, { color: c.label, paddingHorizontal: 20, lineHeight: 26, writingDirection: "rtl" }]}>{info.what}</Text> : null}
            {stuck ? (
              <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 16, padding: 16 }}>
                <Text style={[type.body as any, { color: c.onSoft, lineHeight: 26, writingDirection: "rtl" }]}>{info?.stuck ?? "[בחרי|בחר|בוחרים] את הדבר הכי קטן שאפשר לעשות עכשיו, [והתחילי|והתחל|ומתחילים] ממנו."}</Text>
              </View>
            ) : <View style={{ paddingHorizontal: 20 }}><Button title="נתקעתי כאן" onPress={() => setStuck(true)} /></View>}
            <Section>
              {next ? <Row title="מה הצעד הבא שלי?" subtitle={next.title} onPress={() => go(next.lessonId ? `/lesson/${next.lessonId}` : next.href ?? "/path")} /> : null}
              {info?.lessonId ? <Row title="השיעור שעוזר כאן" subtitle={findLesson(info.lessonId).title} onPress={() => go(`/lesson/${info.lessonId}` as Href)} /> : null}
              <Row title="לכתוב שאלה לעוזר" onPress={() => go(info ? { pathname: "/ask", params: { from: info.name } } : "/ask")} />
            </Section>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function FirstTime() {
  const c = useColors();
  // the path when this screen opened: tabs stay mounted behind, and must not take the words of another screen
  const path = usePathname();
  const [info] = useState(() => screenInfo(path));
  const known = useSeen(info?.name);
  const { sample } = useUser();
  if (!info || info.hint === false || known || sample) return null;
  return (
    <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.soft, borderRadius: 16, borderCurve: "continuous", paddingVertical: 12, paddingHorizontal: 16 }}>
      <Text style={[type.callout as any, { color: c.onSoft, flex: 1, lineHeight: 24, writingDirection: "rtl" }]}>{info.what}</Text>
      <Press label="הבנתי" onPress={() => markSeen(info.name)}>
        <Text style={[type.headline as any, { color: c.onSoft, paddingVertical: 10 }]}>הבנתי</Text>
      </Press>
    </View>
  );
}
