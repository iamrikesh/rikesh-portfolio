import { projects } from "@/content/projects";

const work = [
  {
    title: "School sports in Morang",
    label: "Yukta Applications · Education",
    text: "At a school athletics meet, students want to know the result as soon as they cross the line. Our team partnered with PABSON Morang to help organizers record scores and share live results.",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7540124306719064064/",
    link: "Read the event update",
  },
  {
    title: "YEDU & YAFE",
    label: "Yukta Applications · Operations",
    text: "Our two products serve different teams. YEDU helps schools manage academic and administrative work. YAFE helps hospitality teams handle orders and billing. I coordinate the people and priorities behind both.",
    url: "https://www.yukta.app/yedu",
    link: "Explore YEDU",
    second: "https://www.yukta.app/yafe",
  },
  {
    title: "Still",
    label: "Personal · React Native / Expo / TypeScript",
    text: "An Android journal built around a pause. The design challenge was to make it easy to capture the thinking behind a decision while it’s still fresh.",
    url: "https://github.com/iamrikesh/still-trading-journal",
    link: "View the code",
  },
  {
    title: "An interactive portrait",
    label: "Personal · Next.js / Three.js",
    text: "Try the 3D avatar at the top of this page. It follows your pointer and settles down as you scroll away. The model loads on request so you can read the site without downloading it.",
    url: "https://github.com/iamrikesh/rikesh-portfolio",
    link: "View the code",
  },
];

export function Projects() {
  return (
    <section className="chapter" id="projects">
      <h2 className="kicker">02 / Selected work</h2>
      <div>
        {work.map((item) => (
          <article key={item.title} className="prose-block border-b border-border py-9 first:pt-0">
            <p className="font-mono text-xs text-accent">{item.label}</p>
            <h3 className="mt-3 font-display text-3xl font-medium">{item.title}</h3>
            <p>{item.text}</p>
            <div className="mt-4 flex gap-6">
              <a href={item.url} className="ink">{item.link} ↗</a>
              {item.second && <a className="ink" href={item.second}>Explore YAFE ↗</a>}
            </div>
          </article>
        ))}
        <details className="mt-6">
          <summary className="cursor-pointer font-medium hover:text-accent">Earlier software projects</summary>
          {projects.map((p) => (
            <article key={p.slug} className="mt-6">
              <h3 className="font-medium">{p.title}</h3>
              <p className="mt-1 text-muted">{p.description}</p>
              <p className="mt-2 font-mono text-xs text-accent">{p.tech.join(" / ")}</p>
            </article>
          ))}
        </details>
      </div>
    </section>
  );
}
