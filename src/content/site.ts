// All text and links on the page live here.

export const profile = {
  name: "Leon Walder",
  first: "Leon",
  last: "Walder",
  intro:
    "Software Engineering student at TU Graz, interested in security, AI and building software.",
  // Search result snippet (meta description).
  description:
    "Leon Walder. I'm a Software Engineering student at TU Graz, interested in security, AI and building software.",
  github: { label: "GitHub", href: "https://github.com/doveyQ" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/leonwalder" },
  email: { label: "walder.leon@protonmail.com", href: "mailto:walder.leon@protonmail.com" },
};

// The order is the scroll order. `shape` is the data structure the spheres build.
export const sections = [
  { id: "about", title: "About", shape: "a single node" },
  { id: "education", title: "Education", shape: "a stack" },
  { id: "experience", title: "Experience", shape: "a linked list" },
  { id: "projects", title: "Projects", shape: "a tree" },
  { id: "interests", title: "Interests", shape: "a graph" },
  { id: "contact", title: "Contact", shape: "a pointer" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const about = {
  text: "I study Software Engineering and Management at TU Graz and build websites with kjub. Before that, I did internships in IT support, penetration testing and security.",
  tools: {
    title: "Tools",
    text: "C/C++, Java, Python, TypeScript, Rust, Linux, Git and Docker.",
  },
  sports: { title: "Away from the desk", text: "Besides uni, I do a lot of sports." },
};

// Top of the stack first.
export const education = [
  {
    title: "BSc Software Engineering and Management",
    lines: ["TU Graz, 2025 to now"],
  },
  {
    title: "Network Technology & Cyber Security",
    lines: ["HTL Villach, 2019 to 2024", "Diploma thesis on penetration testing"],
  },
];

// Newest first: the head of the list is the current job.
export const experience = [
  { title: "Web Developer", org: "kjub", years: "2026 to now" },
  { title: "Junior Security Intern", org: "BPN Group", years: "2024" },
  { title: "Penetration Testing Intern", org: "addIT", years: "2023" },
  { title: "IT Support & Network Intern", org: "ACP IT Solutions", years: "2021 to 2022" },
];

// `leaves` are the three small nodes below each project in the tree.
export const projects = [
  {
    title: "lenext",
    text: "A length-extension attack in Rust. It forges valid tags for a naive MAC without the key, and shows why Ascon resists.",
    link: { label: "lenext on GitHub", href: "https://github.com/doveyQ/lenext" },
    leaves: ["Rust", "Python", "Ascon"],
  },
  {
    title: "Client work",
    text: "With kjub, a small studio run by TU Graz students, I build websites for clients. Custom software and AI automation are next.",
    link: { label: "kjub.at", href: "https://kjub.at" },
    leaves: ["Websites", "Software", "AI"],
  },
];

export const interests = [
  { title: "Systems & architecture", text: "From low-level code to software that scales." },
  { title: "AI", text: "Building with AI agents and benchmarking what they can actually do." },
  { title: "Building software", text: "Backend and web, from an idea to something that runs." },
  { title: "Cryptography", text: "Why some constructions break and others hold up." },
];
