import { profile } from "@/content/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <SectionHeading eyebrow="01" title="About" />
        <p className="max-w-2xl text-base leading-relaxed text-foreground">
          {profile.bio}
        </p>
        {profile.location && (
          <p className="mt-4 font-mono text-sm text-muted">{profile.location}</p>
        )}
      </Reveal>
    </section>
  );
}
