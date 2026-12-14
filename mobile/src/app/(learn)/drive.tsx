import { Stack } from "expo-router";
import { Drive } from "@/screens/lesson/drive";
export default function Route() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false, presentation: "fullScreenModal" }} />
      <Drive />
    </>
  );
}
