import { projects } from "./projects";
import { skills } from "./skills";
import { profile } from "./profile";
export type Study = {
  name: string;
  text: string;
  stack: string;
  detail: string;
  url?: string;
};
type Stop = {
  id: string;
  date: string;
  label: string;
  title: string;
  role: string;
  lead: string;
  body: string;
  tasks: string[];
  chips: string[];
  cases: Study[];
};
const earlier = projects.map((p, i) => ({
  name: p.title,
  text: p.description,
  stack: p.tech.join(" · "),
  detail: [
    "The question behind this project was how two providers could check the history of a record. I explored how a ledger could preserve the sequence of updates while the web interface presented the record.",
    "Finding a space and reserving it are two parts of the same trip. I used Flutter for the mobile interface and Firebase to keep availability up to date.",
    "The project connects an event listing to ticket selection and payment. I focused on the point where a visitor becomes a ticket holder.",
    "A parent can follow a child’s academic progress and manage payments in one place. This was an early exploration of the everyday administration behind a school.",
    "I wrote the indicator to place time markers directly alongside the data. It lets me see where one session ends and the next begins.",
  ][i],
}));
export const stops: Stop[] = [
  {
    id: "intro",
    date: "Hi",
    label: "Intro",
    title: "RIKESH PURI",
    role: profile.tagline,
    lead: profile.bio,
    body: "",
    tasks: [],
    chips: [],
    cases: [],
  },
  {
    id: "science",
    date: "2016–18",
    label: "St. Xavier’s",
    title: "ST. XAVIER’S",
    role: "Plus Two · Science",
    lead: "St. Xavier’s School, Jawalakhel.",
    body: "Before I studied engineering, I spent two years studying science in Jawalakhel. I still like the rhythm of a practical lesson. Start with a question, test an idea and see what actually happens.",
    tasks: [
      "Completed Plus Two in the science stream",
      "Went on to study information technology at NCIT in 2019",
    ],
    chips: ["Science", "Physics", "Maths", "Lab"],
    cases: [],
  },
  {
    id: "about",
    date: "2019–25",
    label: "NCIT",
    title: "NCIT",
    role: "BEIT · Pokhara University",
    lead: "Nepal College of Information Technology.",
    body: "I graduated in 2025 and am a registered engineer with the Nepal Engineering Council. My software projects took me from parking reservations to patient records. Each one started with a different question about how people share information.",
    tasks: [
      "Built web and mobile applications",
      "Explored record keeping across providers",
      "Worked with networks, operating systems and hardware",
    ],
    chips: ["React", "Node.js", "Flutter", "PHP", "Firebase"],
    cases: earlier.slice(0, 3),
  },
  {
    id: "consulting",
    date: "2024",
    label: "Freelance",
    title: "FREELANCE",
    role: "IT consultant · Principal developer",
    lead: "Helping local businesses reach customers online.",
    body: "I started consulting in mid-2024, alongside my degree. I built software for clients on Upwork and Fiverr. Locally, I worked with owners on how someone would find their product, understand it and get in touch.",
    tasks: [
      "Translated business needs into software projects",
      "Advised owners on their online presence",
      "Handed daily work to staff and kept responsibility for key decisions",
    ],
    chips: ["IT", "Web", "Upwork", "Fiverr", "PHP"],
    cases: [earlier[3]],
  },
  {
    id: "farm",
    date: "2025",
    label: "Farming",
    title: "THE FARM",
    role: "Farmer · Business oversight",
    lead: "What happens after the harvest?",
    body: "In 2025 I started farming. Suddenly I had my own version of a client’s question. How can a grower show a buyer what’s available while the produce is still fresh? My staff handle daily work now. I stay involved in the bigger decisions.",
    tasks: [
      "Worked on agricultural land in Nepal",
      "Explored how technology could help local producers",
      "Delegated day-to-day farm operations",
    ],
    chips: ["Soil", "Crop", "Harvest", "Supply"],
    cases: [
      {
        name: "Harvest log",
        text: "A small experiment in making a harvest visible to the next person.",
        detail:
          "The example in my 3D walk lets you record a quantity in the field and check the total at the cabin. Open Go to and choose Fields to try it. It uses sample data.",
        stack: "Three.js · TypeScript",
        url: "/walk",
      },
    ],
  },
  {
    id: "yukta",
    date: "Dec 2025",
    label: "Yukta",
    title: "YUKTA",
    role: "Co-founder & COO",
    lead: "I lead operations at Yukta Applications.",
    body: "I joined the team in December 2025. I set priorities with the people building our software and follow up on decisions. Much of my work is making sure everyone knows who needs to do what next.",
    tasks: [
      "Coordinate daily operations in Nepal",
      "Plan projects with the team",
      "Connect product decisions to the needs of schools and hospitality teams",
    ],
    chips: skills[0].items.map((v, i) =>
      i === 0 ? "Teams" : v === "Project planning" ? "Planning" : v,
    ),
    cases: [
      {
        name: "School sports in Morang",
        text: "A race lasts seconds. Students want to see their results almost as quickly.",
        detail:
          "Our team partnered with PABSON Morang to help organizers record scores and share live results. The work connected two audiences at the meet, the officials checking each result and the students waiting for it.",
        stack: "Yukta Applications · PABSON Morang",
        url: "https://www.linkedin.com/feed/update/urn:li:activity:7540124306719064064/",
      },
    ],
  },
  {
    id: "projects",
    date: "Today",
    label: "Products",
    title: "YEDU + YAFE",
    role: "Education & hospitality",
    lead: "Two products, two very different working days.",
    body: "At a school, the register connects a classroom to the office. In a café, an order travels from the table to the kitchen and back. I coordinate the people and priorities behind the tools our team builds for both.",
    tasks: [
      "Support the team behind YEDU and YAFE",
      "Follow how information moves between staff",
      "Bring operations and product planning together",
    ],
    chips: ["YEDU", "YAFE", "Orders", "Schools"],
    cases: [
      {
        name: "YEDU",
        text: "Academic and administrative work for schools.",
        stack: "Yukta Applications · Education",
        detail:
          "Attendance is a small but revealing example. A teacher records who is present and the school needs that information for its records. In the valley walk you can try a sample register at the school desk.",
        url: "https://www.yukta.app/yedu",
      },
      {
        name: "YAFE",
        text: "Orders and billing for restaurants and cafés.",
        stack: "Yukta Applications · Hospitality",
        detail:
          "A customer orders tea and momo. The counter needs a total and the kitchen needs a clear ticket. The café in my walk demonstrates that handoff with a sample order.",
        url: "https://www.yukta.app/yafe",
      },
    ],
  },
  {
    id: "skills",
    date: "Ongoing",
    label: "Personal",
    title: "SIDE PROJECTS",
    role: "Independent software projects",
    lead: "I still make time to write code.",
    body: "Some ideas fit on a phone. Others need a whole landscape. I built a journal for capturing a decision, and a 3D portfolio where you can walk through the kinds of places I work with.",
    tasks: skills.slice(1).map((s) => s.items.join(", ")),
    chips: ["Expo", "TypeScript", "Three.js", "Next.js"],
    cases: [
      {
        name: "Still",
        text: "An Android journal built around a pause.",
        stack: "React Native · Expo · TypeScript",
        detail:
          "I wanted a place to capture the reasoning behind a decision while it was still fresh. The design challenge was to make writing a short entry feel natural in that moment.",
        url: "https://github.com/iamrikesh/still-trading-journal",
      },
      {
        name: "Interactive portrait",
        text: "One photograph, thousands of points.",
        detail:
          "The opening portrait uses the same photograph as my previous homepage. I used the photo to shape a particle bust and estimated the parts the camera couldn’t see. Drag horizontally to turn it, or double-click to face forward.",
        stack: "Next.js · TypeScript · Canvas",
        url: "https://github.com/iamrikesh/rikesh-portfolio",
      },
      earlier[4],
    ],
  },
  {
    id: "contact",
    date: "Now",
    label: "Contact",
    title: profile.email.toUpperCase(),
    role: "Get in touch",
    lead: "Kathmandu, Nepal",
    body: "",
    tasks: [],
    chips: ["Email", "GitHub", "LinkedIn", "Yukta"],
    cases: [],
  },
];
