import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "Dealo Admin",
    template: "%s | Dealo Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
