"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion/tokens";

const MAJOR_SERVICE_ROUTES = new Set([
  "/compare",
  "/discover",
  "/connect",
  "/assistant",
  "/business",
]);

export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isServiceRoute = MAJOR_SERVICE_ROUTES.has(pathname);

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0.88, y: isServiceRoute ? 10 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: isServiceRoute ? MOTION_DURATION.emphasis : MOTION_DURATION.fast,
        ease: MOTION_EASE.out,
      }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
