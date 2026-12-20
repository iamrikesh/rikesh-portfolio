import { profile } from "@/content/profile";
import Link from "next/link";
import type { ReactNode } from "react";
export function Reading({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="reading">
      <header>
        <Link href="/">Rikesh Puri</Link>
        <nav aria-label="Portfolio">
          <a href="/about">About</a>
          <a href="/projects">Projects</a>
          <a href="/walk">3D Walk ↗</a>
        </nav>
      </header>
      {children}
      <footer id="contact">
        <h2>Get in touch.</h2>
        <p>
          For demos and partnerships,{" "}
          <a href="https://www.yukta.app/contact">contact Yukta</a>. For open
          roles, visit <a href="https://www.yukta.app/career">Yukta careers</a>.
        </p>
        <nav>
          <a href={"mailto:" + profile.email}>{profile.email}</a>
          {profile.socials.map((s) => (
            <a key={s.label} href={s.url}>
              {s.label}
            </a>
          ))}
        </nav>
      </footer>
    </main>
  );
}
