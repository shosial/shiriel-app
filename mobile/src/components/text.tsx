// Text and TextInput for the whole app: the same as React Native's, and they speak to the user in the form that was chosen
// (data/address.ts). Every screen takes them from here, never from react-native (tested in test/address.test.js).
import { Children, type ComponentProps, type ReactNode } from "react";
import { Text as NativeText, TextInput as NativeTextInput } from "react-native";
import { resolve, useAddress, type Address } from "@/data/address";

// the pieces of a line are joined first, so a form may also hold a value from the code
const speak = (children: ReactNode, form: Address): ReactNode => {
  const parts = Children.toArray(children);
  if (parts.every(p => typeof p === "string" || typeof p === "number")) return parts.length ? resolve(parts.join(""), form) : children;
  return Children.map(children, p => (typeof p === "string" ? resolve(p, form) : p));
};
const label = (text: string | undefined, form: Address) => (text ? resolve(text, form) : text);

export function Text({ children, accessibilityLabel, ...rest }: ComponentProps<typeof NativeText>) {
  const form = useAddress();
  return <NativeText {...rest} accessibilityLabel={label(accessibilityLabel, form)}>{speak(children, form)}</NativeText>;
}

export function TextInput({ placeholder, accessibilityLabel, ...rest }: ComponentProps<typeof NativeTextInput>) {
  const form = useAddress();
  return <NativeTextInput {...rest} placeholder={label(placeholder, form)} accessibilityLabel={label(accessibilityLabel, form)} />;
}
