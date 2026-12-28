// The real lesson media (src/content/media, docs/lesson-videos.md): one expo-video player per lesson screen plays
// the video form (slides + Hebrew voiceover) or the audio form (an audio file, through a hidden view), and drives
// the shared place in player.ts from the file's time. The shared controls (play, 10 seconds, speed, chapters) move
// the file. Hebrew captions are drawn by the app under the video, right to left, and can be turned off.
// Lessons without files keep the drawn frame and the timer, until they are produced.
import { useEffect, useMemo, useRef } from "react";
import { Text, View } from "react-native";
import { createVideoPlayer, VideoView } from "expo-video";
import { cueAt, lessonMedia, type MediaTrack } from "@/content/media";
import { font } from "@/theme/type";
import { useColors } from "@/theme/colors";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import type { Lesson } from "@/data/lessons";
import { player, position, usePlayer } from "./player";

export const trackFor = (lessonId: string, form: "video" | "audio"): MediaTrack | undefined =>
  form === "video" ? lessonMedia[lessonId]?.video : lessonMedia[lessonId]?.audio;

// the file's time, for captions
export function useMediaTime(lesson: Lesson, form: "video" | "audio") {
  const s = usePlayer();
  return position(lesson, form, s);
}

export function LessonMedia({ lesson, form, captions = true, onToggleCaptions }: { lesson: Lesson; form: "video" | "audio"; captions?: boolean; onToggleCaptions?: () => void }) {
  const s = usePlayer();
  const { label: tone, separator } = useColors();
  const track = trackFor(lesson.id, form);
  // the player is made with this form's file (the screen keys it by lesson), so the web view renders the same
  // source the player has: setting it again later would reload the file and lose the press on play
  // one player per file, made with its source and released when the view goes (the screen keys it by lesson).
  // Not useVideoPlayer: on the web its first update replaces the source again, which reloads the file and
  // drops a play that was just asked for.
  const vp = useMemo(() => {
    const p = createVideoPlayer((track ? (typeof track.src === "string" ? { uri: track.src } : track.src) : null) as any);
    p.timeUpdateEventInterval = 0.25;
    p.loop = false;
    return p;
  }, [track?.src]);
  useEffect(() => () => vp.release(), [vp]);
  const attached = useRef(false);

  // hand this file the clock, starting from the kept place
  useEffect(() => {
    if (!track) return;
    vp.currentTime = position(lesson, form, player.get());
    vp.playbackRate = player.get().speed;
    player.attach({ play: () => vp.play(), pause: () => vp.pause() });
    attached.current = true;
    return () => { attached.current = false; player.attach(null); };
  }, [vp, track?.src, lesson.id, form]);

  useEffect(() => {
    const a = vp.addListener("timeUpdate", e => { if (attached.current && player.get().playing) player.sync(e.currentTime); });
    const b = vp.addListener("playToEnd", () => { if (attached.current) player.ended(); });
    // a file that was swapped while playing (video <-> audio) starts once it is ready, at the kept place
    const c = vp.addListener("statusChange", e => {
      if (!attached.current || e.status !== "readyToPlay") return;
      const at = position(lesson, form, player.get());
      if (Math.abs(vp.currentTime - at) > 1.5) vp.currentTime = at;
      if (player.get().playing) vp.play(); else vp.pause();
    });
    return () => { a.remove(); b.remove(); c.remove(); };
  }, [vp, lesson.id, form]);

  // a jump from the controls (chapter, 10 seconds, switching form) moves the file
  const at = position(lesson, form, s);
  useEffect(() => {
    if (!track) return;
    if (Math.abs(vp.currentTime - at) > 1.5) vp.currentTime = at;
  }, [at]);
  useEffect(() => { vp.playbackRate = s.speed; }, [s.speed]);

  if (!track) return null;
  const cue = cueAt(track, at);
  // the audio form plays through a hidden view (on the web a player needs a mounted element)
  if (form === "audio") return <VideoView player={vp} nativeControls={false} style={{ width: 1, height: 1, opacity: 0, position: "absolute" }} />;

  // the captions sit under the picture, not on it, so they never hide the points on the slide
  return (
    <View style={{ gap: 10 }}>
      <View style={{ marginHorizontal: 20, aspectRatio: 16 / 9, borderRadius: 14, borderCurve: "continuous", overflow: "hidden", borderWidth: 1, borderColor: separator, backgroundColor: "#0b0b0c" }}>
        <VideoView player={vp} nativeControls={false} contentFit="contain" style={{ width: "100%", height: "100%" }} />
        <Press onPress={player.toggle} label={s.playing ? "עצירה" : "ניגון"} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}><View style={{ flex: 1 }} /></Press>
        {onToggleCaptions ? (
          <Press onPress={onToggleCaptions} label={captions ? "להסתיר כתוביות" : "להציג כתוביות"} style={{ position: "absolute", top: 8, left: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(42,36,31,0.55)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
              <Icon sf={captions ? "captions.bubble.fill" : "captions.bubble"} md={captions ? "closed_caption" : "closed_caption_disabled"} size={14} color="#fffdfa" />
              <Text style={{ fontFamily: font.medium, fontSize: 14, color: "#fffdfa" }}>כתוביות</Text>
            </View>
          </Press>
        ) : null}
      </View>
      {captions ? (
        <View style={{ marginHorizontal: 20, minHeight: 50, justifyContent: "center" }}>
          <Text style={{ fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: tone, textAlign: "center", writingDirection: "rtl" }}>{cue?.text ?? ""}</Text>
        </View>
      ) : null}
    </View>
  );
}

// the caption line of the audio form, for reading along in the player card
export function AudioCue({ lesson }: { lesson: Lesson }) {
  const at = useMediaTime(lesson, "audio");
  const cue = cueAt(trackFor(lesson.id, "audio"), at);
  return cue ? <Text style={{ fontFamily: font.medium, fontSize: 17, lineHeight: 25, writingDirection: "rtl" }}>{cue.text}</Text> : null;
}

