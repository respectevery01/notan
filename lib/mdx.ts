import { evaluate } from "@mdx-js/mdx";
import * as jsxRuntime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import { createElement, type ComponentType } from "react";
import CodePre from "../components/CodePre";
import CalloutQuote from "../components/CalloutQuote";
import type { TocItem } from "../components/TocTicks";
import remarkCallout from "./remarkCallout";
import rehypeFigure from "./rehypeFigure";
import { buildToc } from "./toc";

/** GFM task-list checkboxes have no label — give them one. */
function MdxInput(props: any) {
  if (props?.type === "checkbox") {
    return createElement("input", { ...props, "aria-label": props["aria-label"] ?? "任务项" });
  }
  return createElement("input", props);
}

function MdxImg(props: any) {
  return createElement("img", { loading: "lazy", decoding: "async", ...props });
}

/** MDX components shared by blog posts, chapters and the Hello page. */
export const mdxComponents = { pre: CodePre, blockquote: CalloutQuote, input: MdxInput, img: MdxImg };

const prettyCode = {
  theme: { light: "github-light", dark: "github-dark" },
  keepBackground: false,
};

/** Compile an MDX source string into a React component + its table of contents. */
export async function renderMdx(
  source: string,
): Promise<{ Content: ComponentType<{ components?: typeof mdxComponents }>; toc: TocItem[] }> {
  const { default: Content } = await evaluate(source, {
    ...jsxRuntime,
    remarkPlugins: [remarkGfm, remarkCallout],
    rehypePlugins: [rehypeSlug, rehypeFigure, [rehypePrettyCode, prettyCode] as never],
  });
  return { Content: Content as unknown as ComponentType<{ components?: typeof mdxComponents }>, toc: buildToc(source) };
}
