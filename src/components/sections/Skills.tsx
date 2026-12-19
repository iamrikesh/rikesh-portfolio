import { skills } from "@/content/skills";

export function Skills() {
  return (
    <section id="skills" className="chapter">
      <h2 className="kicker">03 / Background</h2>
      <div>
        <h3 className="headline">Engineering & operations</h3>
        <p className="mt-5 leading-relaxed text-muted">I studied Information Technology at Nepal College of Information Technology from 2019 to 2025, earning a BEIT from Pokhara University. I’m certified by the Nepal Engineering Council.</p>
        <dl className="mt-8 divide-y divide-border">
          {skills.map(({ category, items }) => (
            <div key={category} className="grid items-baseline gap-2 py-4 sm:grid-cols-[9rem_1fr]">
              <dt className="font-medium">{category}</dt>
              <dd className="leading-relaxed text-muted">{items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
