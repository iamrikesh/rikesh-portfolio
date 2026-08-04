"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { springHover } from "@/lib/animations";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, borderColor: "var(--color-accent)" }}
      transition={springHover}
      className={cn(
        "rounded-md border border-border bg-foreground/[0.02] p-6",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
