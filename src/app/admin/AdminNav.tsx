import Link from "next/link";
import { signOut } from "./actions";

const links = [
  ["/admin", "Overview"],
  ["/admin/questions", "Questions"],
  ["/admin/comments", "Comments & discussions"],
  ["/admin/messages", "Messages"],
  ["/admin/subscribers", "Subscribers"],
  ["/admin/answers", "AI answers"],
  ["/admin/library", "Reference library"],
  ["/admin/security", "Security"],
  ["/studio", "Content editor ↗"],
  ["/", "View site ↗"],
];

export function AdminNav({ email }: { email: string }) {
  return (
    <nav className="mb-8 flex flex-wrap items-center gap-2" aria-label="Admin">
      {links.map(([href, label]) => (
        <Link key={href} href={href} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:border-helix hover:text-helix">{label}</Link>
      ))}
      <span className="ml-auto text-sm text-slate-500">{email}</span>
      <form action={signOut}><button className="rounded-full px-3 py-2 text-sm font-bold text-myth hover:underline">Sign out</button></form>
    </nav>
  );
}
