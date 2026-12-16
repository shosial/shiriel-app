import { Stack, useLocalSearchParams } from "expo-router";
import { TemplateDetail } from "@/screens/templates";
import { templates } from "@/data/client-system";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (<><Stack.Screen options={{ title: templates.find(t => t.id === id)?.title }} /><TemplateDetail id={id} /></>);
}
