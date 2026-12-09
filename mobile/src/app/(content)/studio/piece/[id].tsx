import { Stack, useLocalSearchParams } from "expo-router";
import { PieceScreen, findPiece } from "@/screens/studio/piece";
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (<><Stack.Screen options={{ title: findPiece(id).kind }} /><PieceScreen id={id} /></>);
}
