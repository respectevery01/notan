import { visit } from "unist-util-visit";

const LABELS: Record<string, string> = {
  note: "说明",
  tip: "技巧",
  warning: "警告",
  info: "信息",
  important: "重要",
  caution: "注意",
};

/** Turn GitHub-style `> [!NOTE]` blockquotes into styled callouts. */
export default function remarkCallout() {
  return (tree: unknown) => {
    visit(tree as never, "blockquote", (node: any) => {
      const first = node.children?.[0];
      if (!first || first.type !== "paragraph") return;
      const c = first.children?.[0];
      if (!c || c.type !== "text") return;
      const m = /^\[!(\w+)\][ \t]*\r?\n?/i.exec(c.value);
      if (!m) return;
      const key = m[1].toLowerCase();
      const label = LABELS[key];
      if (!label) return;
      const rest = c.value.slice(m[0].length);
      first.children.shift();
      if (rest.trim()) first.children.unshift({ type: "text", value: rest.replace(/^\s+/, "") });
      if (first.children.length === 0) node.children.shift();
      node.children.unshift({
        type: "paragraph",
        data: { hProperties: { className: ["callout-title"] } },
        children: [{ type: "text", value: label }],
      });
      node.data = node.data ?? {};
      node.data.hProperties = { ...(node.data.hProperties ?? {}), "data-callout": key };
    });
  };
}
