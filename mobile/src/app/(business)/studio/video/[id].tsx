import { useLocalSearchParams } from "expo-router";
import { VideoEditor } from "@/screens/studio/video";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VideoEditor id={id} />;
}
