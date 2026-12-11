"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordView } from "@/app/actions";

// Counts page views anonymously (no cookies, no personal data).
export function ViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    recordView(pathname).catch(() => {});
  }, [pathname]);
  return null;
}
