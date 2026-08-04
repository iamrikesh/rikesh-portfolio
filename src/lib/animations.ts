import type { Transition, Variants } from "motion/react";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export const staggerChildren: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

// Shared spring physics for interactive hover/tap states — every atom
// (Button, Card, Badge) pulls from these two so the "bounce" feels the
// same across the site instead of each component inventing its own.
export const springHover: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 17,
};

export const springTap: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 15,
};
