"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { springHover, springTap } from "@/lib/animations";

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  target?: string;
};

export function Button({
  href,
  children,
  variant = "primary",
  className,
  target,
}: ButtonProps) {
  return (
    <motion.a
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      whileHover={{ scale: 1.04, y: -2, transition: springHover }}
      whileTap={{ scale: 0.96, y: 0, transition: springTap }}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-medium transition-colors",
        variant === "primary" &&
          "bg-accent text-background hover:opacity-90",
        variant === "secondary" &&
          "border border-border text-foreground hover:bg-border/40",
        className
      )}
    >
      {children}
    </motion.a>
  );
}
