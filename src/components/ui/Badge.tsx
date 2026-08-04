"use client";

import { motion } from "motion/react";
import { springHover } from "@/lib/animations";

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <motion.span
      whileHover={{ scale: 1.08, rotate: -2, color: "var(--color-accent)" }}
      transition={springHover}
      className="inline-flex items-center rounded-md border border-border px-2 py-0.5 font-mono text-xs text-muted"
    >
      {children}
    </motion.span>
  );
}
