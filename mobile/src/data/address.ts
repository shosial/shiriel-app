// How the app speaks to the user (chosen by Shiriel, 26.12.2026): feminine, masculine, or a wording that fits everyone.
// A text that changes carries its forms inside it: "[בחרי|בחר|בוחרים] שיעור" = feminine | masculine | for everyone.
// Two parts when feminine and masculine are written the same: "[שלך|שלכם]". The last part is always the wording for everyone.
// Text and TextInput from components/text.tsx choose the form by themselves; a text that leaves the screen (WhatsApp, share,
// copy, accessibility labels) goes through say(). The recorded lessons stay as recorded, in the plural.
import { createStore } from "./store";

export type Address = "f" | "m" | "n";
export const addressOptions: { key: Address; label: string }[] = [{ key: "f", label: "לשון נקבה" }, { key: "m", label: "לשון זכר" }, { key: "n", label: "בלי הבדל" }];

export const address = createStore<{ form: Address }>("address", { form: "n" });
export const useAddress = () => address.useStore().form;

const TOKEN = /\[([^[\]|]+(?:\|[^[\]|]+){1,2})\]/g;
export function resolve(text: string, form: Address) {
  if (!text.includes("|")) return text;
  return text.replace(TOKEN, (_, inside: string) => {
    const parts = inside.split("|");
    return form === "n" ? parts[parts.length - 1] : form === "m" && parts.length === 3 ? parts[1] : parts[0];
  });
}

// the text in the form that was chosen
export const say = (text: string) => resolve(text, address.get().form);
