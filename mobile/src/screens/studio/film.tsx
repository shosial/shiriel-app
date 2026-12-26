// Filming mode: the script as big lines, one at a time, with the shot tip under it. Dark, calm, phone-first.
// In the real app the camera sits behind the text; in the demo the lines move on with a tap.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { font } from "@/theme/type";
import { findPiece } from "./piece";

export function Film({ id }: { id: string }) {
  const router = useRouter();
  const p = findPiece(id);
  const lines = [p.hook, ...p.lines.slice(1)];
  const [i, setI] = useState(0);
  const tip = p.shotTips?.[Math.min(i, (p.shotTips?.length ?? 1) - 1)];
  const last = i >= lines.length - 1;
  return (
    <View style={{ flex: 1, backgroundColor: "#16130f", paddingHorizontal: 24, paddingTop: 60, paddingBottom: 110, justifyContent: "space-between" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Press onPress={() => router.back()} label="סגירה">
          <Icon sf="xmark" md="close" size={24} color="#f3ece3" />
        </Press>
        <Text style={{ fontFamily: font.num, fontSize: 14, color: "rgba(243,236,227,0.6)" }}>{i + 1} / {lines.length}</Text>
      </View>

      <Press onPress={() => setI(n => Math.min(n + 1, lines.length - 1))} label="השורה הבאה">
        <View style={{ gap: 18 }}>
          {i > 0 ? <Text style={{ fontFamily: font.medium, fontSize: 20, lineHeight: 28, color: "rgba(243,236,227,0.35)", writingDirection: "rtl" }}>{lines[i - 1]}</Text> : null}
          <Text style={{ fontFamily: font.bold, fontSize: 34, lineHeight: 44, color: "#f3ece3", writingDirection: "rtl" }}>{lines[i]}</Text>
          {!last ? <Text style={{ fontFamily: font.medium, fontSize: 20, lineHeight: 28, color: "rgba(243,236,227,0.35)", writingDirection: "rtl" }}>{lines[i + 1]}</Text> : null}
        </View>
      </Press>

      <View style={{ gap: 18, alignItems: "center" }}>
        {tip ? <Text style={{ fontFamily: font.regular, fontSize: 15, color: "#e07b55", textAlign: "center" }}>{tip}</Text> : null}
        <Press onPress={() => (last ? router.replace(`/studio/video/${p.id}`) : setI(n => n + 1))} label={last ? "סיימתי" : "השורה הבאה"}>
          <View style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: "#f3ece3", alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: last ? 28 : 56, height: last ? 28 : 56, borderRadius: last ? 6 : 28, backgroundColor: "#e07b55" }} />
          </View>
        </Press>
        <Text style={{ fontFamily: font.regular, fontSize: 14, color: "rgba(243,236,227,0.6)" }}>טעית? זה בסדר. [תמשיכי|תמשיך|ממשיכים], [ותערכי|ותערוך|ועורכים] אחר כך.</Text>
      </View>
    </View>
  );
}
