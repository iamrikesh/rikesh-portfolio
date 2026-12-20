import { profile } from "./profile";
type Topic = { body: string; action?: string; url?: string };
const visit = { action: "Explore the valley", url: "/walk" };
const source = {
  action: "Explore the code",
  url: "https://github.com/iamrikesh/rikesh-portfolio",
};
const yedu = { action: "Explore YEDU", url: "https://www.yukta.app/yedu" };
const yafe = { action: "Explore YAFE", url: "https://www.yukta.app/yafe" };
export const topics: Record<string, Topic> = {
  Science: {
    body: "My path into engineering started with Plus Two Science at St. Xavier’s School in Jawalakhel, where I studied from 2016 to 2018.",
  },
  Physics: {
    body: "The letters in this portfolio have mass and velocity. Try tossing one across the screen. Gravity pulls it down and collisions change its direction.",
    ...source,
  },
  Maths: {
    body: "The labels around each model follow an ellipse. Their size changes with their position to suggest depth on a flat screen.",
    ...source,
  },
  Lab: {
    body: "A practical lesson starts with a question you can test. Try planting two crops in the valley and adding compost to just one. Which one ripens first?",
    ...visit,
  },
  React: {
    body: "I used React for the interface of my health record project. It also manages the interactive parts of this portfolio, including the panel you’re reading.",
    ...source,
  },
  "Node.js": {
    body: "Node.js runs JavaScript outside the browser. I paired it with React in my event management and electronic health record projects.",
  },
  Flutter: {
    body: "I used Flutter for Park In, a mobile app that connects finding a parking space with reserving it.",
  },
  PHP: {
    body: "I used PHP for Parents Portal, an early project that brought academic progress and school payments together for families.",
  },
  Firebase: {
    body: "Park In used Firebase to keep parking availability up to date as people made reservations.",
  },
  IT: {
    body: "I started IT consulting in mid-2024, working with local businesses while completing my engineering degree.",
  },
  Web: {
    body: "When I review a business website, I start with a customer’s first visit. Can they find the product, understand it and reach the owner?",
  },
  Upwork: {
    body: "Upwork was one of the places where I connected with clients for freelance software development.",
  },
  Fiverr: {
    body: "I took on software projects through Fiverr alongside consulting for local business owners.",
  },
  Soil: {
    body: "The valley garden has three planting beds. Choose Fields, tend a bed and water it. The soil darkens to show which beds you’ve watered.",
    ...visit,
  },
  Crop: {
    body: "In the garden simulation, tomatoes and carrots grow while you explore. Turn harvested tomatoes into compost to speed up the next crop.",
    ...visit,
  },
  Harvest: {
    body: "When staff handle daily work, the next person needs a clear record. Try entering a sample harvest in the fields and checking it at the cabin.",
    ...visit,
  },
  Supply: {
    body: "My farming work made me interested in how local producers share what is available. Recording the crop and the quantity picked is a useful first step.",
  },
  Teams: {
    body: "As co-founder and COO at Yukta Applications, I coordinate daily operations across the team in Nepal.",
    action: "See careers at Yukta",
    url: "https://www.yukta.app/career",
  },
  Planning: {
    body: "My part in a project is to agree on priorities with the team, clarify who owns the next step and follow up on decisions.",
  },
  "IT consulting": {
    body: "Working with local owners taught me to start with their daily routines. At Yukta I apply that approach to the needs of schools and cafés.",
  },
  YEDU: {
    body: "YEDU is Yukta’s education product. The school in my 3D walk includes a sample attendance register you can try.",
    ...yedu,
  },
  YAFE: {
    body: "YAFE is Yukta’s hospitality product. In the valley café you can explore an example of taking an order and sending it to the kitchen.",
    ...yafe,
  },
  Orders: {
    body: "Choose the YAFE desk in the valley, add a few items and send a sample ticket to the kitchen. The demo never places a real order.",
    ...visit,
  },
  Schools: {
    body: "Visit the school desk to mark students present or absent and see the class total change. The register uses fictional students.",
    ...visit,
  },
  Expo: {
    body: "I used Expo with React Native to build Still, an Android journal for recording the reasoning behind a decision.",
    action: "View Still on GitHub",
    url: "https://github.com/iamrikesh/still-trading-journal",
  },
  TypeScript: {
    body: "TypeScript lets me describe what a scene, a crop or a café order contains. It catches mismatched data between the 3D world and its controls before the app runs.",
    ...source,
  },
  "Three.js": {
    body: "Three.js renders the valley in your browser. A perspective camera follows your movement, and rays from the camera identify the doors and screens you point at.",
    ...visit,
  },
  "Next.js": {
    body: "Next.js serves this timeline and the 3D walk as separate pages. You can explore my work here without loading the entire village.",
    ...source,
  },
  Email: {
    body:
      "For a direct conversation about my work, write to " +
      profile.email +
      ".",
    action: "Write an email",
    url: "mailto:" + profile.email,
  },
  GitHub: {
    body: "Explore my public repositories, including the code behind this portfolio and the 3D valley.",
    action: "Open GitHub",
    url: profile.socials.find((s) => s.label === "GitHub")?.url,
  },
  LinkedIn: {
    body: "Connect with me on LinkedIn to follow my work in software and operations at Yukta Applications.",
    action: "Visit LinkedIn",
    url: profile.socials.find((s) => s.label === "LinkedIn")?.url,
  },
  Yukta: {
    body: "For product demos, school or café software and partnership enquiries, reach the team at Yukta Applications.",
    action: "Contact Yukta",
    url: "https://www.yukta.app/contact",
  },
};
