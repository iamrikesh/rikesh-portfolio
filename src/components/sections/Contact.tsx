import { profile } from "@/content/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <SectionHeading eyebrow="05" title="Contact" />
        <p className="max-w-xl text-base text-muted">
          The best way to reach me is by email.
        </p>
        <div className="mt-6">
          <Button href={`mailto:${profile.email}`} variant="primary">
            {profile.email}
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
