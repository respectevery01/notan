"use client";

import { CircleAlert, Info, Lightbulb, TriangleAlert } from "lucide-react";

const CALLOUT_ICONS: Record<string, typeof Info> = {
  note: Info,
  info: Info,
  tip: Lightbulb,
  warning: TriangleAlert,
  caution: TriangleAlert,
  important: CircleAlert,
};

export default function CalloutQuote({ children, ...rest }: any) {
  const type = rest["data-callout"];
  const Icon = type ? CALLOUT_ICONS[type] : undefined;
  if (!Icon) return <blockquote {...rest}>{children}</blockquote>;
  return (
    <blockquote {...rest}>
      <Icon className="callout-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
      {children}
    </blockquote>
  );
}
