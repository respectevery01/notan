import { visit } from "unist-util-visit";

/** Wrap lone images in <figure>, and tables in a scrollable wrapper. */
export default function rehypeFigure() {
  return (tree: unknown) => {
    visit(tree as never, "element", (node: any, index: number | undefined, parent: any) => {
      if (!parent || typeof index !== "number" || !Array.isArray(parent.children)) return;

      if (node.tagName === "table") {
        const pcls = parent.properties?.className;
        if (Array.isArray(pcls) && pcls.includes("table-wrap")) return;
        parent.children[index] = {
          type: "element",
          tagName: "div",
          properties: { className: ["table-wrap"] },
          children: [node],
        };
        return;
      }

      if (node.tagName !== "p") return;
      const kids = (node.children ?? []).filter((c: any) => !(c.type === "text" && !String(c.value).trim()));
      if (kids.length !== 1) return;
      const img = kids[0];
      if (img.type !== "element" || img.tagName !== "img") return;
      img.properties = { ...(img.properties ?? {}), loading: "lazy", decoding: "async" };
      const alt = String(img.properties?.alt ?? "").trim();
      const children: any[] = [img];
      if (alt) {
        children.push({
          type: "element",
          tagName: "figcaption",
          properties: {},
          children: [{ type: "text", value: alt }],
        });
      }
      parent.children[index] = { type: "element", tagName: "figure", properties: {}, children };
    });
  };
}
