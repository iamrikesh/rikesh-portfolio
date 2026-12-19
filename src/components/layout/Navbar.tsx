import { profile } from "@/content/profile";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Work" },
  { href: "#skills", label: "Background" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <nav className="frame flex items-center justify-between py-4">
        <a href="#top" aria-label="Rikesh Puri, back to top" className="flex items-center gap-2.5">
          <Logo name={profile.name} size="sm" />
          <span className="hidden sm:inline font-display text-lg font-medium text-foreground">
            {profile.name}
          </span>
        </a>
        <ul className="flex gap-3 text-xs text-muted sm:gap-6 sm:text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="group relative inline-block py-2 transition-colors hover:text-foreground"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
