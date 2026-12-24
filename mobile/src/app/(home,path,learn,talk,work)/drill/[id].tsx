import { useLocalSearchParams } from "expo-router";
import { DrillScreen } from "@/screens/practice";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DrillScreen key={id} id={id} />;
}
