import type { Metadata } from "next";
import { profile } from "@/content/profile";

export const origin = "https://www.rikeshpuri.com.np";
export const pages = {
  "/": {
    title: "Rikesh Puri | Co-founder & COO at Yukta Applications",
    description:
      "Explore Rikesh Puri’s interactive portfolio, from software engineering and farming in Nepal to leading operations at Yukta Applications in Kathmandu.",
  },
  "/about": {
    title: "About Rikesh Puri | Engineering and operations in Nepal",
    description:
      "Meet Rikesh Puri, co-founder and COO of Yukta Applications. Read about his engineering degree at NCIT, IT consulting, farming and work with schools and cafés.",
  },
  "/projects": {
    title: "Software projects by Rikesh Puri | Web, mobile and 3D",
    description:
      "Explore Rikesh Puri’s projects, including a Three.js village, a four-view particle portrait, mobile apps and his work with the team behind YEDU and YAFE.",
  },
  "/walk": {
    title: "Walk the Valley | Interactive 3D village by Rikesh Puri",
    description:
      "Visit a virtual school, farm and café in Rikesh Puri’s 3D portfolio. Try YEDU and YAFE demos, grow crops or play volleyball in your browser.",
  },
};
type Path = keyof typeof pages;
export function pageMeta(path: Path): Metadata {
  const { title, description } = pages[path];
  const images = [
    {
      url: "/cover.jpg",
      width: 1200,
      height: 630,
      alt: "Rikesh Puri, co-founder and COO at Yukta Applications, above an illustrated Nepali valley",
    },
  ];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: path === "/about" ? "profile" : "website",
      siteName: profile.name,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
const personId = origin + "/about#rikesh",
  siteId = origin + "/#site";
const person = {
  "@id": personId,
  "@type": "Person",
  name: profile.name,
  url: origin + "/about",
  image: origin + "/rikesh.webp",
  jobTitle: "Co-founder and Chief Operating Officer",
  worksFor: {
    "@type": "Organization",
    name: "Yukta Applications",
    url: "https://www.yukta.app/",
  },
  sameAs: profile.socials.filter((s) => s.label !== "Yukta").map((s) => s.url),
  homeLocation: {
    "@type": "City",
    name: "Kathmandu",
    containedInPlace: { "@type": "Country", name: "Nepal" },
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Nepal College of Information Technology",
    alternateName: "NCIT",
  },
  knowsAbout: [
    "Software engineering",
    "Operations management",
    "IT consulting",
    "Farming",
  ],
};
export function StructuredData({
  path,
  items,
}: {
  path: Path;
  items?: string[];
}) {
  const { title, description } = pages[path];
  const url = origin + path;
  const site = {
    "@type": "WebSite",
    "@id": siteId,
    url: origin + "/",
    name: profile.name,
    author: { "@id": personId },
  };
  const page = {
    "@type":
      path === "/about"
        ? "ProfilePage"
        : path === "/projects"
          ? "CollectionPage"
          : "WebPage",
    "@id": url + "#page",
    url,
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": siteId },
    author: { "@id": personId },
    mainEntity: items
      ? {
          "@type": "ItemList",
          itemListElement: items.map((name, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
          })),
        }
      : path === "/walk"
        ? undefined
        : { "@id": personId },
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [site, page, person],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
