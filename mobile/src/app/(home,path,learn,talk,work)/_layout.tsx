// Every tab shares every inner screen, so a screen opens inside the tab the user is in and "back" returns to where they
// were. The roots are (home)/index, (path)/path, (learn)/learn, (talk)/ask and (work)/business. An inner screen opened by its
// address belongs to the first tab by name, so the names keep (home) first.
import { TabStack } from "@/components/tab-stack";

export const unstable_settings = {
  initialRouteName: "index", path: { initialRouteName: "path" }, learn: { initialRouteName: "learn" },
  talk: { initialRouteName: "ask" }, work: { initialRouteName: "business" },
};
const roots: Record<string, [string, string]> = {
  "(home)": ["index", "בית"], "(path)": ["path", "המסלול שלי"], "(learn)": ["learn", "ללמוד"],
  "(talk)": ["ask", "לשאול"], "(work)": ["business", "הלקוחות שלי"],
};

export default function Layout({ segment }: { segment: string }) {
  const [root, title] = roots[segment] ?? roots["(home)"];
  return <TabStack root={root} title={title} bare />;
}
