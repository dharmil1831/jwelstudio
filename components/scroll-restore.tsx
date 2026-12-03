"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Clears any leftover body/html overflow locks from overlays so every page can scroll. */
export function ScrollRestore() {
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
  }, [pathname]);

  return null;
}
