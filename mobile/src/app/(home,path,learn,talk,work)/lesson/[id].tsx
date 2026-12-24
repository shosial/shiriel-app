import { useLocalSearchParams } from "expo-router";
import { LessonScreen } from "@/screens/lesson/lesson";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LessonScreen id={id} />;
}
