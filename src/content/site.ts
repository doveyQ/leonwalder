// All text and links on the page live here.

export const profile = {
  name: "Leon Walder",
  first: "Leon",
  last: "Walder",
  intro:
    "Software Engineering student at TU Graz, into AI, systems programming and cryptography.",
  // Search result snippet (meta description).
  description:
    "Leon Walder. I'm a Software Engineering student at TU Graz, into AI, machine learning, systems programming and cryptography.",
  github: { label: "GitHub", href: "https://github.com/doveyQ" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/leonwalder" },
  email: { label: "walder.leon@protonmail.com", href: "mailto:walder.leon@protonmail.com" },
};

// The order is the scroll order. `shape` is the data structure the spheres build.
export const sections = [
  { id: "about", title: "About", shape: "as a single node" },
  { id: "education", title: "Education", shape: "as a stack" },
  { id: "experience", title: "Experience", shape: "as a linked list" },
  { id: "projects", title: "Projects", shape: "as a tree" },
  { id: "interests", title: "Interests", shape: "as a graph" },
  { id: "contact", title: "Contact", shape: "as a pointer" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const about = {
  text: "I study Software Engineering and Management at TU Graz and build software and websites with kjub. My background is in infosec, and I still like security, but I'd rather build the fix than write the report.",
  skills: [
    { title: "Languages", text: "C/C++, Java, Python. Learning Rust and TypeScript." },
    { title: "Systems", text: "Linux, POSIX, RISC-V and SystemVerilog." },
    { title: "Backend", text: "Spring Boot, Hibernate, PostgreSQL and Docker." },
  ],
  sports: { title: "Sports", text: "Running, gym, volleyball and basketball." },
};

// Top of the stack first.
export const education = [
  {
    title: "BSc Software Engineering and Management",
    years: "2025 to now",
    lines: ["TU Graz"],
  },
  {
    title: "Network Technology & Cyber Security",
    years: "2019 to 2024",
    lines: ["HTL Villach", "Diploma thesis on penetration testing"],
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
    text: "Forges valid MAC tags without the key, using a length-extension attack. Ascon resists it. Next: an AI agent tries to break both.",
    link: { label: "View on GitHub", href: "https://github.com/doveyQ/lenext" },
    leaves: ["Rust", "Python", "Cryptography"],
  },
  {
    title: "Client work",
    text: "Websites and shops with kjub, our studio of three TU Graz students. Clients: LoderFire, Isabelle Theurer, Sabine Leberbauer.",
    link: { label: "Visit kjub.at", href: "https://kjub.at" },
    leaves: ["Astro", "TypeScript", "Web"],
  },
];

export const interests = [
  { title: "AI & ML", text: "How models learn, and what AI agents can really do. Where I want to go next." },
  { title: "Systems", text: "What really happens below the code I write." },
  { title: "Security & cryptography", text: "Why some systems break and others hold up." },
  { title: "Backend", text: "Java, APIs and databases. The part nobody sees." },
];

export const contact = {
  text: "Got a job, a project or a hackathon team with a free spot? Send me an email.",
  links: [
    { label: "Email", text: "walder.leon@protonmail.com", href: "mailto:walder.leon@protonmail.com" },
    { label: "GitHub", text: "doveyQ", href: "https://github.com/doveyQ" },
    { label: "LinkedIn", text: "leonwalder", href: "https://www.linkedin.com/in/leonwalder" },
  ],
};
