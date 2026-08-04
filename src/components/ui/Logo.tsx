"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { springHover } from "@/lib/animations";

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Logo({
  name,
  size = "sm",
  className,
}: {
  name: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ rotate: -4, scale: 1.06 }}
      transition={springHover}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border border-accent/40 bg-accent/10 font-display font-medium text-accent",
        size === "sm" ? "h-8 w-8 text-sm" : "h-14 w-14 text-xl sm:h-16 sm:w-16 sm:text-2xl",
        className
      )}
    >
      {initialsOf(name)}
    </motion.div>
  );
}
