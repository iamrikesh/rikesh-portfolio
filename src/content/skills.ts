import type { SkillCategory } from "@/types/content";

export const skills: SkillCategory[] = [
  {
    category: "Development",
    items: ["JavaScript", "React.js", "Node.js", "PHP", "Flutter", "Firebase", "Hyperledger Fabric", "Pine Script"],
  },
  { category: "Tools", items: ["Git", "GitHub", "VS Code", "Microsoft Office", "Google Workspace"] },
  { category: "Networking", items: ["TCP/IP", "DNS", "DHCP", "LAN/WAN", "Routers", "Switches", "Wi-Fi"] },
  {
    category: "IT Support",
    items: ["Hardware diagnostics", "Software installation", "Printer/peripheral support", "Documentation"],
  },
  { category: "Operating Systems", items: ["Windows", "Linux"] },
];
