import { Valley } from "@/components/sections/Valley";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <Valley />
      <About />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}
