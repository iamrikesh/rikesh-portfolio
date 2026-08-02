import { experience } from "@/content/experience";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <SectionHeading eyebrow="02" title="Experience" />
      </Reveal>
      <div className="flex flex-col gap-10">
        {experience.map((job) => (
          <Reveal key={`${job.company}-${job.startDate}`}>
            <div className="border-l border-border pl-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-xl font-medium text-foreground">
                  {job.role} · {job.company}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {job.startDate} — {job.endDate ?? "Present"}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">{job.summary}</p>
              {job.highlights && job.highlights.length > 0 && (
                <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-foreground">
                  {job.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
