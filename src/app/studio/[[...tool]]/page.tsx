import { Studio } from "./Studio";
import { sanityConfigured } from "@/sanity/env";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!sanityConfigured) {
    return (
      <main className="mx-auto max-w-xl p-10 font-sans">
        <h1 className="text-2xl font-extrabold">The editor isn&apos;t connected yet</h1>
        <p className="mt-3">Add <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> to the Vercel environment variables, then redeploy. See SETUP.md.</p>
      </main>
    );
  }
  return <Studio />;
}
