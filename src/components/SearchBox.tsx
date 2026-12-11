import { Search } from "lucide-react";

// Plain GET form: works without JavaScript and on slow connections.
export function SearchBox({ defaultValue = "", size = "lg" }: { defaultValue?: string; size?: "lg" | "md" }) {
  return (
    <form action="/search" method="get" role="search" className="relative w-full">
      <label htmlFor={`q-${size}`} className="sr-only">Search health information</label>
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        id={`q-${size}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search a condition, medicine or symptom…"
        className={`w-full rounded-full border-0 bg-white pl-14 pr-32 text-ink shadow-xl shadow-black/20 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-pulse/50 ${size === "lg" ? "py-4 text-lg" : "py-3"}`}
      />
      <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-helix px-5 py-2.5 font-bold text-white hover:bg-helix-600">
        Search
      </button>
    </form>
  );
}
