// The opening animation (about 2.5 seconds, once per launch, tap to skip). It starts on the same cream as the
// native splash screen, so the hand-over is seamless:
//   1. the black plate settles in,  2. "Si" is written into it from left to right,
//   3. the sparkle of the i lights up with one soft beat,  4. the name and the line under it rise in,
//   5. everything fades into the home screen.
// The three layers are drawn by scripts/make-icons.mjs (intro-plate, intro-letters, intro-full).
// With "reduce motion" on, it only fades.
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { Text } from "@/components/text";
import { Image } from "expo-image";
import Animated, {
  Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { font } from "@/theme/type";

const SIZE = 168;
const CREAM = "#EAE1D3";
const INK = "#1d1814";
const out = Easing.out(Easing.cubic);

export function Intro({ onDone }: { onDone: () => void }) {
  const still = useReducedMotion();
  const plate = useSharedValue(0);
  const write = useSharedValue(0);
  const spark = useSharedValue(0);
  const beat = useSharedValue(1);
  const name = useSharedValue(0);
  const line = useSharedValue(0);
  const all = useSharedValue(1);

  const finish = () => { all.value = withTiming(0, { duration: 380 }, ok => { if (ok) scheduleOnRN(onDone); }); };

  useEffect(() => {
    if (still) {
      plate.value = 1; write.value = 1; spark.value = 1; name.value = 1; line.value = 1;
      all.value = withDelay(900, withTiming(0, { duration: 300 }, ok => { if (ok) scheduleOnRN(onDone); }));
      return;
    }
    plate.value = withTiming(1, { duration: 520, easing: out });
    write.value = withDelay(420, withTiming(1, { duration: 700, easing: Easing.inOut(Easing.cubic) }));
    spark.value = withDelay(1120, withTiming(1, { duration: 260 }));
    beat.value = withDelay(1120, withSequence(withTiming(1.045, { duration: 170, easing: out }), withTiming(1, { duration: 260 })));
    name.value = withDelay(1300, withTiming(1, { duration: 480, easing: out }));
    line.value = withDelay(1520, withTiming(1, { duration: 480, easing: out }));
    all.value = withDelay(2550, withTiming(0, { duration: 420 }, ok => { if (ok) scheduleOnRN(onDone); }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrap = useAnimatedStyle(() => ({ opacity: all.value }));
  const mark = useAnimatedStyle(() => ({ opacity: plate.value, transform: [{ scale: (0.9 + plate.value * 0.1) * beat.value }] }));
  const clip = useAnimatedStyle(() => ({ width: SIZE * write.value }));
  const sparkStyle = useAnimatedStyle(() => ({ opacity: spark.value }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: name.value, transform: [{ translateY: (1 - name.value) * 10 }] }));
  const lineStyle = useAnimatedStyle(() => ({ opacity: line.value, transform: [{ translateY: (1 - line.value) * 8 }] }));

  return (
    <Animated.View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: CREAM, zIndex: 100 }, wrap]}>
      <Pressable accessibilityLabel="Si שיווק חכם" accessibilityHint="נגיעה מדלגת" onPress={finish}
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 26 }}>
        {/* the mark reads left to right, whatever the app direction */}
        <Animated.View style={[{ width: SIZE, height: SIZE, direction: "ltr" }, mark]}>
          <Image source={require("../../assets/brand/intro-plate.png")} style={{ position: "absolute", width: SIZE, height: SIZE }} />
          <Animated.View style={[{ position: "absolute", left: 0, top: 0, height: SIZE, overflow: "hidden" }, clip]}>
            <Image source={require("../../assets/brand/intro-letters.png")} style={{ width: SIZE, height: SIZE }} />
          </Animated.View>
          <Animated.View style={[{ position: "absolute", width: SIZE, height: SIZE }, sparkStyle]}>
            <Image source={require("../../assets/brand/intro-full.png")} style={{ width: SIZE, height: SIZE }} />
          </Animated.View>
        </Animated.View>
        <View style={{ alignItems: "center", gap: 8 }}>
          <Animated.Text style={[{ fontFamily: font.display, fontSize: 30, color: INK }, nameStyle]}>
            <Text style={{ fontFamily: font.numMedium, fontSize: 27 }}>Si</Text> שיווק חכם
          </Animated.Text>
          <Animated.Text style={[{ fontFamily: font.regular, fontSize: 15, color: "rgba(29,24,20,0.6)" }, lineStyle]}>
            שיווק, לקוחות וליווי אישי
          </Animated.Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
