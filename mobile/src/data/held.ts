// What is written but waits for screenshots or a screen recording (Shiriel's rule, 24.12.2026: a lesson that has to be SEEN is not
// ready without them). The public site leaves it out; the private demo shows it: EXPO_PUBLIC_DRAFTS=1 npx expo export -p web.
// To release: delete the line here. For ManyChat also replace content/guides/manychat.json with content/next/manychat.json.
export const drafts = process.env.EXPO_PUBLIC_DRAFTS === "1";
export const waiting = ["organic-7", "systems-2", "systems-3", "systems-4", "ai-talk-4", "ai-talk-5"];
export const isOpen = (lessonId: string) => drafts || !waiting.includes(lessonId);
// the ManyChat bots (/bots) go out together with their lesson
export const botsOpen = isOpen("organic-7");
