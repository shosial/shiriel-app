import { useLocalSearchParams } from "expo-router";
import { PromptScreen } from "@/screens/prompts";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PromptScreen id={id} />;
}
