import { useLocalSearchParams } from "expo-router";
import { SiAgentScreen } from "@/screens/si-agent";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SiAgentScreen key={id} id={id} />;
}
