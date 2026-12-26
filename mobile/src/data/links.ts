// Links that open a real app without an account or a server: a WhatsApp chat with a ready message, and an event in Google Calendar.
// Nothing leaves the device until the user taps, and sends or saves there.

// 050-1234567 -> 972501234567
export const waNumber = (phone = "") => {
  const d = phone.replace(/\D/g, "");
  if (d.length < 9) return "";
  return d.startsWith("972") ? d : d.startsWith("0") ? `972${d.slice(1)}` : d;
};
export const whatsappUrl = (text: string, phone?: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;

// start: "2026-12-28T10:30", Israel time
export function calendarUrl(title: string, start: string, minutes = 30) {
  const from = new Date(`${start}:00Z`);
  const stamp = (d: Date) => d.toISOString().slice(0, 19).replace(/[-:]/g, "");
  const dates = `${stamp(from)}/${stamp(new Date(from.getTime() + minutes * 60000))}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&ctz=Asia/Jerusalem`;
}

// "28.12" or "28.12.26" and "10:30" -> "2026-12-28T10:30". A date without a year is the next time it comes. undefined when it is not a date.
export function parseWhen(date: string, time: string, today: string): string | undefined {
  const d = date.trim().match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2}|\d{4}))?$/);
  const t = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!d || !t || Number(t[1]) > 23 || Number(t[2]) > 59) return undefined;
  const two = (s: string) => s.padStart(2, "0");
  const make = (year: string) => `${year}-${two(d[2])}-${two(d[1])}`;
  let day = make(d[3] ? (d[3].length === 2 ? `20${d[3]}` : d[3]) : today.slice(0, 4));
  if (!d[3] && day < today) day = make(String(Number(today.slice(0, 4)) + 1));
  const real = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(real.getTime()) || real.toISOString().slice(0, 10) !== day) return undefined;
  return `${day}T${two(t[1])}:${t[2]}`;
}

// the open site; files for download live in mobile/public/files and are published with it
export const siteUrl = "https://shosial.github.io/shiriel-app";
export const businessFile = { empty: `${siteUrl}/files/si-business.xlsx`, example: `${siteUrl}/files/si-business-example.xlsx` };

// Shiriel's business number, the one on the public site
export const shirielPhone = "0502411710";
