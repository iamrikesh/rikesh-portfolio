import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-border bg-foreground/[0.02] p-6",
        className
      )}
    >
      {children}
    </div>
  );
}
