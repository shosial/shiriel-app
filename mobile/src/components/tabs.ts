// The five tabs, in the words of what one does there and not of departments (Shiriel, 24.12.2026).
export const tabs = [
  { name: "(home)", href: "/", label: "בית", sf: "house", md: "home" },
  { name: "(path)", href: "/path", label: "המסלול שלי", sf: "point.topleft.down.to.point.bottomright.curvepath", md: "route" },
  { name: "(learn)", href: "/learn", label: "ללמוד", sf: "play.rectangle", md: "smart_display" },
  { name: "(talk)", href: "/ask", label: "לשאול", sf: "text.bubble", md: "forum" },
  { name: "(work)", href: "/business", label: "הלקוחות שלי", sf: "person.2", md: "groups" },
] as const;
