// All page content lives here. Facts come from cv.typ, the cover letters
// and the lenext README.

export const profile = {
  name: "Leon Walder",
  intro: "Software Engineering student at TU Graz.",
  // Search result snippet (meta description).
  description:
    "Leon Walder. I'm a Software Engineering student at TU Graz, interested in security, AI and building software.",
  github: { label: "github.com/doveyQ", href: "https://github.com/doveyQ" },
  linkedin: {
    label: "linkedin.com/in/leonwalder",
    href: "https://www.linkedin.com/in/leonwalder",
  },
  email: { label: "walder.leon@protonmail.com", href: "mailto:walder.leon@protonmail.com" },
};

export const interests = [
  {
    title: "Systems & architecture",
    text: "From low-level code to software that scales.",
  },
  {
    title: "AI",
    text: "Building with AI agents and benchmarking what they can actually do.",
  },
  {
    title: "Building software",
    text: "Backend and web, from an idea to something that runs.",
  },
  {
    title: "Cryptography",
    text: "Why some constructions break and others hold up.",
  },
];

export type Project = {
  name: string;
  year: string;
  stack: string[];
  text: string;
  link: { label: string; href: string };
  spec: { key: string; value: string }[];
};

export const projects: Project[] = [
  {
    name: "lenext",
    year: "2026",
    stack: ["Rust", "Python"],
    text: "A length-extension attack against a naive MAC, built from scratch in Rust. It forges valid tags without the key, and shows why Ascon-Hash256 resists the same attack.",
    link: { label: "github.com/doveyQ/lenext", href: "https://github.com/doveyQ/lenext" },
    spec: [
      { key: "mac", value: "tag = H(K ‖ M)" },
      { key: "forge", value: "M ‖ glue ‖ x  → valid" },
      { key: "ascon", value: "same attack → rejected" },
    ],
  },
  {
    name: "Client work",
    year: "2026 –",
    stack: ["Astro", "TypeScript"],
    text: "With kjub, a small studio run by TU Graz students, I build websites for clients. We are now taking the same approach to custom software and AI automation, and are building those up as our next services.",
    link: { label: "kjub.at", href: "https://kjub.at" },
    spec: [
      { key: "websites", value: "for clients" },
      { key: "software", value: "building up" },
      { key: "ai", value: "automation, building up" },
    ],
  },
];

export type Row = { date: string; title: string; org: string; notes?: string[] };

export const education: Row[] = [
  { date: "2025 –", title: "BSc Software Engineering and Management", org: "TU Graz" },
  {
    date: "2019 – 24",
    title: "Network Technology & Cyber Security",
    org: "HTL Villach",
    notes: ["Diploma thesis on penetration testing"],
  },
];

export const experience: Row[] = [
  { date: "2026 –", title: "Web Developer", org: "kjub" },
  { date: "2024", title: "Junior Security Intern", org: "BPN Group" },
  { date: "2023", title: "Penetration Testing Intern", org: "addIT" },
  { date: "2021 – 22", title: "IT Support & Network Intern", org: "ACP IT Solutions" },
];

export const tools = ["C/C++", "Java", "Python", "TypeScript", "Rust", "Linux", "Git", "Docker"];
