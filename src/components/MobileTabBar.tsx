"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, LayoutGrid, MessageCircleQuestion, PlayCircle } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/topics", label: "Topics", Icon: LayoutGrid },
  { href: "/videos", label: "Videos", Icon: PlayCircle },
  { href: "/ask", label: "Ask", Icon: MessageCircleQuestion },
  { href: "/saved", label: "Saved", Icon: Bookmark },
];

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {tabs.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${active ? "text-pulse" : "text-white/70"}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
