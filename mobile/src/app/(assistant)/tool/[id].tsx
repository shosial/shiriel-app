import { useLocalSearchParams } from "expo-router";
import { ClaudeToolScreen } from "@/screens/claude-tool";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ClaudeToolScreen id={id} />;
}
