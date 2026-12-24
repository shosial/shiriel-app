import { useLocalSearchParams } from "expo-router";
import { GuideScreen } from "@/screens/guide";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GuideScreen id={id} />;
}
