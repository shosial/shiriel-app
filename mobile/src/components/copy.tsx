// "העתקה": copies a text. In the browser straight to the clipboard; on the phone, or when the browser blocks it, the share sheet
// opens, where copy is the first option (no extra package for one button).
import { useState } from "react";
import { Platform, Share, View } from "react-native";
import { Text } from "@/components/text";
import { Press } from "./press";
import { Icon } from "./icon";
import { useColors } from "@/theme/colors";
import { say } from "@/data/address";
import { font } from "@/theme/type";

async function copy(raw: string) {
  const text = say(raw);
  if (Platform.OS === "web") {
    try { await navigator.clipboard.writeText(text); return "הועתק"; } catch { return "לא הצלחתי להעתיק. אפשר לסמן את הטקסט"; }
  }
  try { await Share.share({ message: text }); } catch { /* closed */ }
  return undefined;
}

export function Copy({ text, label = "העתקה" }: { text: string; label?: string }) {
  const c = useColors();
  const [said, setSaid] = useState<string>();
  return (
    <Press label={`${label}: ${text}`} onPress={async () => { setSaid(await copy(text)); setTimeout(() => setSaid(undefined), 2500); }} style={{ alignSelf: "flex-start" }}>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center", minHeight: 44, paddingHorizontal: 4 }}>
        <Icon sf={said === "הועתק" ? "checkmark" : "doc.on.doc"} md={said === "הועתק" ? "check" : "content_copy"} size={17} color={c.label} />
        <Text accessibilityLiveRegion="polite" style={{ fontFamily: font.bold, fontSize: 15, color: c.label }}>{said ?? label}</Text>
      </View>
    </Press>
  );
}
