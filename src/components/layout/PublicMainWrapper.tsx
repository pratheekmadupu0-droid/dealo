"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function PublicMainWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return <main className={`flex-1 ${isHome ? "" : "pt-16"}`}>{children}</main>;
}
