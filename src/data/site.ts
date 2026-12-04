/**
 * Brand text, socials and the four official club domains:
 * Tech, Graphics, Socials & Content, and Events & PR.
 * People, achievements, history, events and headline metrics are managed via /admin.
 */

export const site = {
  name: "The CodeBreakers Club",
  short: "TCB",
  tagline: "Breaking Codes, Creating Minds.",
  college: "Ramdeobaba University · Nagpur",
  about:
    "The CodeBreakers is a student-led developer and creative community at Ramdeobaba University, Nagpur. Built across four core domains—Tech, Graphics, Socials & Content, and Events & PR—every member has a space to engineer real software, design bold visuals, tell compelling stories, and run flagship campus experiences.",
  socials: {
    instagram: { label: "@thecodebreakers", href: "https://www.instagram.com/thecodebreakers/" },
    linkedin: { label: "thecodebreakers-rcoem", href: "https://www.linkedin.com/company/thecodebreakers-rcoem/" },
    x: { label: "@CodebreakersRBU", href: "https://x.com/CodebreakersRBU" },
  },
  /** Printed on the back of the mascot's hoodie: one badge per club year. */
  hoodieYears: ["2K23", "2K24", "2K25", "2K26"],
};

export const nav = [
  { id: "about", label: "About" },
  { id: "domains", label: "Domains" },
  { id: "events", label: "Events" },
  { id: "history", label: "History" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "team", label: "Team" },
] as const;

export type DomainId = "tech" | "graphics" | "socials-content" | "events-pr";

export type Domain = {
  id: DomainId;
  title: string;
  tagline: string;
  blurb: string;
  tracks: { name: string; detail: string }[];
  stack: string[];
  icon: "tech" | "graphics" | "socials" | "events";
  leadKeywords: RegExp;
  accent: string;
};

export const domains: Domain[] = [
  {
    id: "tech",
    title: "Tech",
    tagline: "Engineering, algorithms, AI & Web3",
    blurb:
      "The core engineering engine of TCB. From full-stack web apps and timed competitive programming contests to machine learning models, blockchain dApps, and open-source campus tools.",
    tracks: [
      { name: "Web Development", detail: "Modern full-stack apps with React, Next.js, Tailwind & Node.js" },
      { name: "Competitive Programming", detail: "DSA, timed contests, Codeforces & ICPC problem-solving" },
      { name: "Machine Learning & AI", detail: "Python, PyTorch, TensorFlow & hands-on GenAI workshops" },
      { name: "Blockchain & Web3", detail: "Smart contracts, Solidity, Rust & decentralized systems" },
    ],
    stack: ["React", "Next.js", "C++ / DSA", "Python", "PyTorch", "Solidity"],
    icon: "tech",
    leadKeywords: /tech/i,
    accent: "#13cdce",
  },
  {
    id: "graphics",
    title: "Graphics",
    tagline: "Visual systems, UI/UX & 3D craft",
    blurb:
      "Designing what language cannot articulate. We craft posters, event branding, UI prototypes, motion graphics, and 3D assets that give every TCB initiative an unmistakable visual identity.",
    tracks: [
      { name: "Brand & Visual Identity", detail: "Event themes, logos, color systems & merch hoodies" },
      { name: "UI / UX & Prototyping", detail: "Interactive product interfaces and web showcase layouts" },
      { name: "Motion & 3D Art", detail: "Blender renders, stage visuals & dynamic poster design" },
    ],
    stack: ["Figma", "Illustrator", "Photoshop", "Blender", "After Effects"],
    icon: "graphics",
    leadKeywords: /graphic/i,
    accent: "#13cdce",
  },
  {
    id: "socials-content",
    title: "Socials & Content",
    tagline: "Storytelling, editorial & digital voice",
    blurb:
      "The voice and narrative pulse of the club. We write technical blogs, event scripts, captions, and run high-reach social reels and digital campaigns that connect developers across campus.",
    tracks: [
      { name: "Content & Copywriting", detail: "Event narratives, scripts, announcements & editorial blogs" },
      { name: "Social Media & Reels", detail: "Short-form video campaigns, recaps & community highlights" },
      { name: "Digital Engagement", detail: "Cross-platform storytelling across Instagram, LinkedIn & X" },
    ],
    stack: ["Copywriting", "Scripts", "Reels", "Technical Blogs", "Social Strategy"],
    icon: "socials",
    leadKeywords: /social|content/i,
    accent: "#13cdce",
  },
  {
    id: "events-pr",
    title: "Events & PR",
    tagline: "Hackathons, operations & campus outreach",
    blurb:
      "Turning ideas into unforgettable campus experiences. From 800+ participant hackathons and 3-day tech carnivals to public relations, sponsorships, and seamless stage execution.",
    tracks: [
      { name: "Flagship Hackathons", detail: "End-to-end execution of Hacksphere, Code Construct & FizzBuzz" },
      { name: "Public Relations & Outreach", detail: "Publicity drives, campus partnerships & external outreach" },
      { name: "Logistics & Hosting", detail: "Stage hosting, participant ops, scheduling & game zones" },
    ],
    stack: ["Event Ops", "Public Relations", "Outreach", "Stage Hosting", "Sponsorships"],
    icon: "events",
    leadKeywords: /event|publicity|pr/i,
    accent: "#13cdce",
  },
];

export const techMarquee = [
  "Tech",
  "Graphics",
  "Socials & Content",
  "Events & PR",
  "React",
  "Next.js",
  "TypeScript",
  "Three.js",
  "Python",
  "C++",
  "Rust",
  "Figma",
  "TensorFlow",
  "Solidity",
  "Blender",
];
