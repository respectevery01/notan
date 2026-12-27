import {
  Bot, Braces, Component, LayoutGrid, Library, ListChecks, ListTree,
  MessageCircle, MessageSquareText, Palette, Shapes, Spline, Type,
  type LucideIcon,
} from "lucide-react";

/** Chapter icons — all from lucide-react (the site's single icon library). */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  tokens: Braces,
  color: Palette,
  typography: Type,
  icons: Shapes,
  layout: LayoutGrid,
  components: Component,
  "information-architecture": ListTree,
  wording: MessageSquareText,
  feedback: MessageCircle,
  motion: Spline,
  "agent-ergonomics": Bot,
  "craft-checklist": ListChecks,
  resources: Library,
};
