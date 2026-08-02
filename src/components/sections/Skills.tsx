import { skills } from "@/content/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Badge } from "@/components/ui/Badge";

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <SectionHeading eyebrow="04" title="Skills" />
      </Reveal>
      <div className="flex flex-col gap-6">
        {skills.map((group) => (
          <Reveal key={group.category}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
              <h3 className="w-32 shrink-0 font-mono text-sm text-muted">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Badge key={item}>{item}</Badge>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
