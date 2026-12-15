import Markdoc, { type Config, type Node } from "@markdoc/markdoc";
import React from "react";

/**
 * Renders Markdoc safely (no raw HTML) on either server or client.
 * Links to other sites open in a new tab with rel=noreferrer.
 */
const config = {
  nodes: {
    link: {
      render: "a",
      attributes: { href: { type: String }, title: { type: String } },
      transform(node: Node, cfg: Config) {
        const attrs = node.transformAttributes(cfg) as { href?: string; title?: string };
        const href = typeof attrs.href === "string" ? attrs.href : "#";
        const safe = /^(https?:|\/|#|mailto:)/i.test(href) ? href : "#";
        const external = /^https?:/i.test(safe);
        return new Markdoc.Tag(
          "a",
          { href: safe, ...(external ? { target: "_blank", rel: "noreferrer" } : {}) },
          node.transformChildren(cfg),
        );
      },
    },
  },
};

export function MarkdocContent({ source, className }: { source: string; className?: string }) {
  const ast = Markdoc.parse(source ?? "");
  const content = Markdoc.transform(ast, config);
  return <div className={className ?? "prose-body"}>{Markdoc.renderers.react(content, React)}</div>;
}
