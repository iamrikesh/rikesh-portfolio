import { Reading } from "@/components/PortfolioReading";
import Link from "next/link";
import { stops } from "@/content/timeline";
import { pageMeta, StructuredData } from "../site";
import "../reading.css";
export const metadata = pageMeta("/projects");
const groups = [
  {
    id: "yukta",
    title: "At Yukta Applications",
    intro:
      "As co-founder and COO, I coordinate operations and project planning for the team behind these products.",
    cases: [...stops[6].cases, ...stops[5].cases],
  },
  {
    id: "independent",
    title: "Independent projects",
    intro:
      "I use personal projects to try out different ways of interacting with software, from writing a short entry to walking through an entire village.",
    cases: [
      {
        name: "Walk the Valley",
        text: "A first-person tour of a school, a farm and a café.",
        detail:
          "I built a small world where you can try a sample attendance register, grow crops and place a café order. The same scene supports keyboard navigation, mouse look and a touch joystick.",
        stack: "Three.js · TypeScript",
        url: "/walk",
      },
      ...stops[7].cases.map((entry) =>
        entry.name === "Interactive portrait"
          ? {
              ...entry,
              detail:
                "I aligned the front, back and side views at the eyes, chin and collar. A build script samples the images into a compact map of light and dark values. The browser wraps those values around curved cross-sections to place the particles in 3D. The angles between the photos are estimates.",
            }
          : entry,
      ),
      ...stops[4].cases,
    ],
  },
  {
    id: "engineering",
    title: "Earlier software work",
    intro:
      "These web and mobile projects explore how people reserve a space, buy a ticket or share a record.",
    cases: [...stops[2].cases, ...stops[3].cases],
  },
];
export default function Projects() {
  return (
    <Reading>
      <StructuredData
        path="/projects"
        items={groups.flatMap((group) => group.cases.map((c) => c.name))}
      />
      <section className="reading-lead">
        <div>
          <small>Rikesh Puri · Selected work</small>
          <h1>Software projects</h1>
          <p>
            I work across product operations and software engineering in
            Kathmandu, Nepal. <a href="/about">Read about my background</a> or
            jump into the <a href="/walk">3D valley</a>.
          </p>
        </div>
      </section>
      {groups.map((group, i) => (
        <section key={group.id} id={group.id}>
          <small>0{i + 1} / 03</small>
          <h2>{group.title}</h2>
          <p>{group.intro}</p>
          {group.cases.map((c) => (
            <article key={c.name}>
              <div>
                <h3>{c.name}</h3>
                <small>{c.stack}</small>
              </div>
              <div>
                <p>
                  {c.text} {c.detail}
                </p>
                {c.name === "Interactive portrait" && (
                  <p>
                    My first ripple pushed the particles outward and changed the
                    shape of the face. I kept the points in place and moved a
                    narrow band of light across them instead.{" "}
                    <Link href="/">Try rotating the portrait</Link> by dragging
                    it sideways.
                  </p>
                )}
                {c.name === "Harvest log" && (
                  <p>
                    Choose Fields, open Tend garden and select Harvest log. Save
                    a quantity, then visit the Harvest log desk. The same total
                    appears there for the rest of the visit.
                  </p>
                )}
                {c.url && (
                  <a href={c.url}>
                    {c.url === "/walk"
                      ? "Enter the valley"
                      : c.url.includes("github")
                        ? "View source on GitHub"
                        : c.url.includes("linkedin")
                          ? "Read the event update"
                          : "Explore " + c.name}{" "}
                    ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      ))}
    </Reading>
  );
}
