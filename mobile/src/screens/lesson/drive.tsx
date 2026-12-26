// Drive mode: the audio lessons on one dark screen with big buttons and nothing to type.
// It plays the course in a row: at the end of a lesson it goes on to the next one by itself,
// and it always continues from where it stopped. Visual lessons (lesson.visualOnly) are skipped: they need the screen. (Real app: background play and the lock screen.)
import { useEffect } from "react";
import { useWindowDimensions, View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { font } from "@/theme/type";
import { audioLessons, findLesson } from "@/data/lessons";
import { player, position, total, usePlayer } from "./player";
import { TimeLine } from "./parts";
import { lessonsText } from "@/data/format";

const ink = "#f3ece3";
const soft = "rgba(243,236,227,0.6)";
const accent = "#cfa955";

function Big({ sf, md, label, onPress, size = 76 }: { sf: string; md: string; label: string; onPress: () => void; size?: number }) {
  return (
    <Press onPress={onPress} label={label}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: "rgba(243,236,227,0.1)", alignItems: "center", justifyContent: "center" }}>
        <Icon sf={sf} md={md} size={size * 0.42} color={ink} />
      </View>
    </Press>
  );
}

export function Drive() {
  const s = usePlayer();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const small = useWindowDimensions().width < 360; // the three buttons need air between them on a narrow phone
  useEffect(() => { player.setDrive(true); return () => player.setDrive(false); }, []);
  const l = findLesson(s.lessonId);
  const at = position(l, "audio", s);
  const of = total(l, "audio");
  const rest = audioLessons.slice(audioLessons.indexOf(l) + 1); // visual lessons are not heard in the car
  const restMin = Math.round(rest.reduce((m, x) => m + total(x, "audio"), 0) / 60);
  const speeds = [1, 1.25, 1.5, 2];

  return (
    <View style={{ flex: 1, backgroundColor: "#16130f", paddingTop: insets.top + 12, paddingBottom: insets.bottom + 80, paddingHorizontal: 24, justifyContent: "space-between" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Icon sf="car.fill" md="directions_car" size={20} color={accent} />
          <Text style={{ fontFamily: font.bold, fontSize: 17, color: ink }}>מצב נסיעה</Text>
        </View>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace("/path"))} label="סגירה">
          <View style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: 14, borderWidth: 1, borderColor: "rgba(243,236,227,0.3)" }}>
            <Text style={{ fontFamily: font.medium, fontSize: 16, color: ink }}>סגירה</Text>
          </View>
        </Press>
      </View>

      <View style={{ gap: 10 }}>
        <Text style={{ fontFamily: font.medium, fontSize: 15, color: soft }}>{l.course} · שיעור {l.number}</Text>
        <Text style={{ fontFamily: font.display, fontSize: 32, lineHeight: 40, color: ink, writingDirection: "rtl" }}>{l.title}</Text>
        <Text style={{ fontFamily: font.regular, fontSize: 18, lineHeight: 25, color: soft, writingDirection: "rtl" }}>
          פרק {s.chapter + 1}: {l.chapters[s.chapter].title}
        </Text>
      </View>

      <View style={{ gap: 28 }}>
        <TimeLine at={at} of={of} color={accent} dark />
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Big sf="gobackward.10" md="replay_10" label="10 שניות אחורה" size={small ? 64 : 76} onPress={() => player.skip(-10)} />
          <Press onPress={player.toggle} label={s.playing ? "עצירה" : "ניגון"}>
            <View style={{ width: small ? 104 : 128, height: small ? 104 : 128, borderRadius: 64, backgroundColor: ink, alignItems: "center", justifyContent: "center" }}>
              <Icon sf={s.playing ? "pause.fill" : "play.fill"} md={s.playing ? "pause" : "play_arrow"} size={56} color="#16130f" />
            </View>
          </Press>
          <Big sf="goforward.10" md="forward_10" label="10 שניות קדימה" size={small ? 64 : 76} onPress={() => player.skip(10)} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 14 }}>
          <Press onPress={() => player.setSpeed(speeds[(speeds.indexOf(s.speed) + 1) % speeds.length])} label={`מהירות ${s.speed}`}>
            <View style={{ paddingVertical: 14, paddingHorizontal: 22, borderRadius: 14, backgroundColor: "rgba(243,236,227,0.1)" }}>
              <Text style={{ fontFamily: font.numMedium, fontSize: 18, color: ink }}>{s.speed}x</Text>
            </View>
          </Press>
          {rest.length ? (
            <Press onPress={player.next} label="לשיעור הבא">
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14, paddingHorizontal: 22, borderRadius: 14, backgroundColor: "rgba(243,236,227,0.1)" }}>
                <Text style={{ fontFamily: font.bold, fontSize: 18, color: ink }}>לשיעור הבא</Text>
                <Icon sf="forward.end.fill" md="skip_previous" size={20} color={ink} />
              </View>
            </Press>
          ) : null}
        </View>
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: "rgba(243,236,227,0.12)", paddingTop: 16, gap: 4 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 16, color: ink }}>
          {rest.length ? `[תמשיכי|תמשיך|ממשיכים] ברצף: עוד ${lessonsText(rest.length)}, ${restMin} דק'` : "זה השיעור האחרון ברצף"}
        </Text>
        <Text style={{ fontFamily: font.regular, fontSize: 15, color: soft }}>
          {rest.length ? `אחר כך: ${rest[0].title}. ` : ""}עצרתם? בפעם הבאה ממשיכים בדיוק מכאן.
        </Text>
      </View>
    </View>
  );
}
