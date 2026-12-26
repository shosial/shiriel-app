// A WhatsApp chat with a ready message. Every message leaves the app from here, in the form of address the user chose.
import { say } from "./address";
import { waNumber } from "./links";

export const whatsappUrl = (text: string, phone?: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(say(text))}`;
