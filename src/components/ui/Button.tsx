import { cn } from "@/lib/utils";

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
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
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
    </a>
  );
}
