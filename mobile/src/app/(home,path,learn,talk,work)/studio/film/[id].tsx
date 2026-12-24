import { Stack, useLocalSearchParams } from "expo-router";
import { Film } from "@/screens/studio/film";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (<><Stack.Screen options={{ headerShown: false, presentation: "fullScreenModal" }} /><Film id={id} /></>);
}
