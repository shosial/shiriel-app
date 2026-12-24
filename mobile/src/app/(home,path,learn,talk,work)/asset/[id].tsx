import { useLocalSearchParams } from "expo-router";
import { AssetScreen } from "@/screens/portfolio";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AssetScreen key={id} id={id} />;
}
