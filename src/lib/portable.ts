import type { Block } from "@/content/types";

// Converts between the site's simple Block[] format and Sanity Portable Text.

type Span = { _type: "span"; _key?: string; text: string; marks?: string[] };
type PTBlock =
  | { _type: "block"; _key?: string; style?: string; listItem?: string; level?: number; children?: Span[]; markDefs?: unknown[] }
  | { _type: "callout"; _key?: string; tone?: "warning" | "info"; text?: string };

const key = () => Math.random().toString(36).slice(2, 10);
const textOf = (b: { children?: Span[] }) => (b.children ?? []).map((c) => c.text).join("");

export function fromPortableText(pt: PTBlock[] | null | undefined): Block[] {
  const out: Block[] = [];
  for (const b of pt ?? []) {
    if (b._type === "callout") {
      out.push({ type: "callout", tone: b.tone === "warning" ? "warning" : "info", text: b.text ?? "" });
      continue;
    }
    if (b._type !== "block") continue;
    const text = textOf(b);
    if (b.listItem) {
      const last = out[out.length - 1];
      if (last?.type === "ul") last.items.push(text);
      else out.push({ type: "ul", items: [text] });
    } else if (b.style === "h2" || b.style === "h3") {
      out.push({ type: "h2", text });
    } else if (text.trim()) {
      out.push({ type: "p", text });
    }
  }
  return out;
}

export function toPortableText(blocks: Block[]): PTBlock[] {
  const span = (text: string): Span[] => [{ _type: "span", _key: key(), text, marks: [] }];
  return blocks.flatMap((b): PTBlock[] => {
    switch (b.type) {
      case "h2":
        return [{ _type: "block", _key: key(), style: "h2", children: span(b.text), markDefs: [] }];
      case "ul":
        return b.items.map((i) => ({ _type: "block" as const, _key: key(), style: "normal", listItem: "bullet", level: 1, children: span(i), markDefs: [] }));
      case "callout":
        return [{ _type: "callout", _key: key(), tone: b.tone, text: b.text }];
      default:
        return [{ _type: "block", _key: key(), style: "normal", children: span(b.text), markDefs: [] }];
    }
  });
}
