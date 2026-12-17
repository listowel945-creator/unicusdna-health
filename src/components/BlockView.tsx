import { AlertTriangle, Info } from "lucide-react";
import type { Block } from "@/content/types";

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-10 font-sans text-2xl font-extrabold tracking-tight">{block.text}</h2>;
    case "ul":
      return <ul className="list-disc space-y-2 pl-6 marker:text-helix">{block.items.map((i) => <li key={i}>{i}</li>)}</ul>;
    case "callout":
      return (
        <div className={`flex gap-3 rounded-2xl border p-5 font-sans text-base ${block.tone === "warning" ? "border-amber-300 bg-amber-50" : "border-helix/30 bg-helix-50"}`}>
          {block.tone === "warning" ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" /> : <Info className="mt-0.5 h-5 w-5 shrink-0 text-helix" aria-hidden="true" />}
          <p>{block.text}</p>
        </div>
      );
    default:
      return <p>{block.text}</p>;
  }
}
