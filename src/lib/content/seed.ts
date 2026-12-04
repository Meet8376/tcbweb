/**
 * Starting content, used until an admin saves a collection for the first time.
 * After that, the admin panel (/admin) is the source of truth. You don't need to edit this file.
 */

import type { Achievement, ClubEvent, Content, Member, MemberGroup, Tenure } from "./types";

const OLD = "https://thecodebreakers2k25.vercel.app";
const photo = (file: string) => `${OLD}/team/${file}.webp`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const SESSION = "2025-26";

function roster(group: MemberGroup, rows: [name: string, role: string, file?: string][]): Member[] {
  return rows.map(([name, role, file], i) => ({
    id: `m-${slug(name)}`,
    name,
    role,
    group,
    session: SESSION,
    photo: file ? photo(file) : undefined,
    order: i,
  }));
}

const members: Member[] = [
  ...roster("core", [
    ["Aakarsh Verma", "President", "Aakarsh_Verma"],
    ["Kshirin Modi", "Vice President", "Kshirin_Modi"],
    ["Harshit Sahu", "Tech Lead", "Harshit_Sahu"],
    ["Radha Kamalwar", "Events Lead", "Radha_Kamalwar"],
    ["Preshtha Ramchandani", "Content Lead", "Preshtha_Ramchandani"],
    ["Armaan Ahmed", "Socials Lead", "Armaan_Ahmed"],
    ["Pranav Kolhe", "Graphics Lead", "Pranav_Kolhe"],
    ["Nikunj Agarwal", "Publicity Lead", "Nikunj_Agarwal"],
    ["Aaditya Hajari", "Tech Co-Lead", "Aaditya_Hajari"],
    ["Vivian Richard Demello", "Tech Co-Lead", "Vivian_Richard_Demello"],
    ["Shraddha Agrawal", "Content Co-Lead", "Shraddha_Agrawal"],
    ["Vaishnavi Nandurkar", "Graphics Co-Lead", "Vaishnavi_Nandurkar"],
    ["Vyakhya Goyal", "Events Co-Lead", "Vyakhya_Goyal"],
    ["Soumya Agrawal", "Events Co-Lead", "Soumya_Agrawal"],
    ["Amber Shukla", "Publicity Co-Lead", "Amber_Shukla"],
    ["Saee Joshi", "Publicity Co-Lead", "Saee-Joshi"],
    ["Diyansh Wasnik", "Socials Co-Lead", "Diyansh_Wasnik"],
  ]),
  ...roster("exec", [
    ["Abhishek Angadi", "Executive", "Abhishek_Angadi"],
    ["Aditya Yadav", "Executive", "Aditya_Yadav"],
    ["Anurag Sharma", "Executive", "Anurag_Sharma"],
    ["Divya Tiwari", "Executive", "Divya_Tiwari"],
    ["Gargi Kulkarni", "Executive", "Gargi_Kulkarni"],
    ["Mohd. Shayan Qureshi", "Executive", "Mohd_Shayan_Qureshi"],
    ["Moli Agrawal", "Executive", "Moli_Agrawal"],
    ["Om Chillure", "Executive", "Om_Chillure"],
    ["Pranit Rathkanthiwar", "Executive", "Pranit_Rathkanthiwar"],
    ["Projjwal Mitra", "Executive", "PROJJWAL_MITRA"],
    ["Purval Neware", "Executive", "Purval_Neware"],
    ["Revanshu Pusadkar", "Executive", "Revanshu_Pusadkar"],
    ["Ruchita Bhende", "Executive", "Ruchita_Bhende"],
    ["S. A. Balaji", "Executive"],
    ["Sarvesh Bhanarkar", "Executive", "Sarvesh_Bhanarkar"],
    ["Shubham Agarwal", "Executive", "Shubham_Agarwal"],
    ["Vedika Bandewar", "Executive", "Vedika_Bandewar"],
    ["Siddharth Dwivedi", "Executive"],
    ["Swaraj Lakhe", "Executive", "Swaraj_Lakhe"],
    ["Janhavi Parate", "Executive"],
  ]),
  ...roster(
    "member",
    [
      "Aaditya Gupta", "Aditya Umak", "Ananya Soni", "Baisakhi Parida", "Gurleen Kaur Dhillon",
      "Harshwardhan Chhangani", "Ishanya Kejriwal", "Madhura Milind Askar", "Meet Agrawal", "Meet Rajbhoj",
      "Mrunmayee Deshpande", "Naman Gabbur", "Om Supe", "Rakshit Dandhare", "Samarth Paranjpe",
      "Suhani Dhande", "Suhani Nankani",
    ].map((n) => [n, "Member"] as [string, string]),
  ),
];

const placement = (name: string, title: string, org: string, lpa: number, lpaLabel?: string): Achievement => ({
  id: `a-${slug(name)}-${slug(org)}`,
  name,
  category: "placement",
  title,
  org,
  lpa,
  lpaLabel,
});

const achievements: Achievement[] = [
  placement("Om Chillure", "Software Engineer", "xAI", 50, "50+"),
  placement("Suyog Parkhi", "Product Engineer", "Juspay", 21),
  placement("Mushan Khan", "Software Engineer", "Infosys", 21),
  placement("Harshit Sahu", "Software Engineer", "Porter", 19),
  placement("Anas Khan", "Software Engineer", "Porter", 19),
  placement("Prathamesh Rajbhoj", "SDE 1", "Kickdrum", 16),
  placement("Pranit Rathkanthiwar", "Software Engineer", "PTC", 14),
  placement("Tejas Singh", "Software Engineer", "Infosys", 11),
  placement("Lavanya Chawla", "Software Engineer", "Infosys", 11),
  placement("Ikshit Talera", "Software Engineer", "Infosys", 11),
  placement("Aditya Yadav", "Software Engineer", "Infosys", 11),
  placement("Aditya Pande", "Software Engineer", "Infosys", 11),
  placement("Netal Sarda", "Business Analyst", "Almashines", 8),
  placement("Moli Agrawal", "Software Engineer", "Opus Tech", 7),
  placement("Mohd. Shayan Qureshi", "Software Engineer", "Infosys", 7),
  placement("Aakarsh Verma", "Software Engineer", "Infosys", 7),
  ...[
    "Aakarsh Verma", "Harshit Sahu", "Aaditya Hajari", "Vivian Richard Demello", "Vyakhya Goyal",
    "Swaraj Lakhe", "Siddharth Dwivedi", "Mrunmayee Deshpande", "Aaditya Gupta", "Mohd. Shayan Qureshi",
    "Gurleen Kaur Dhillon", "Kaivalya Maske", "Abhishek Angadi", "Moli Agrawal", "S. A. Balaji", "Shubham Agarwal",
  ].map(
    (name): Achievement => ({
      id: `a-${slug(name)}-hackathon`,
      name,
      category: "hackathon",
      title: "Hackathon winner",
      note: "Hackathon and internship wins, carried over from the previous site. Add the event names in the admin panel.",
    }),
  ),
];

const tenures: Tenure[] = [
  {
    id: "t-2025-26",
    session: "2025-26",
    president: "Aakarsh Verma",
    vicePresident: "Kshirin Modi",
    teachersInCharge: [],
    highlight: "Code Construct brought hands-on AI to campus; the club website goes 3D.",
  },
  {
    id: "t-2024-25",
    session: "2024-25",
    highlight: "Hacksphere 2.0 (800+ participants), Carnival Carousel and FizzBuzz 2.0.",
  },
  { id: "t-2023-24", session: "2023-24" },
  { id: "t-2022-23", session: "2022-23" },
];

const events: ClubEvent[] = [
  {
    id: "e-fizzbuzz-2",
    title: "FizzBuzz 2.0",
    date: "September 2024",
    year: "2024",
    description: "A wave of enjoyment that rewarded teamwork and logic-building through friendly competition.",
    stats: [
      { label: "Team registrations", value: "100+" },
      { label: "Prize pool", value: "₹6,000" },
    ],
    image: `${OLD}/events/fizzbuzz2.webp`,
  },
  {
    id: "e-carnival-carousel",
    title: "Carnival Carousel",
    date: "February 2025",
    year: "2025",
    description:
      "A 3-day fun-filled ride: quick games in Sikke Di Hera Pheri, brain-crushing puzzles in Decode Junction and Catch the Flag in Khul Ja Sim Sim.",
    stats: [
      { label: "Days", value: "3" },
      { label: "Game zones", value: "3" },
    ],
    image: `${OLD}/events/carnivalcarousel.webp`,
  },
  {
    id: "e-hacksphere-2",
    title: "Hacksphere 2.0",
    date: "March 2025",
    year: "2025",
    description: "A two-round collaborative hackathon: an online Ideathon, then an onsite build for the top teams.",
    stats: [
      { label: "Participants", value: "800+" },
      { label: "Teams", value: "279" },
      { label: "Prize pool", value: "₹15,000" },
    ],
    image: `${OLD}/events/hacksphere2.webp`,
  },
  {
    id: "e-code-construct",
    title: "Code Construct",
    date: "September 2025",
    year: "2025",
    description:
      "A one-day, hands-on introduction to the power of AI: practical usage, interactive sessions and real-world applications of AI tools.",
    stats: [
      { label: "Hands-on workshop", value: "1 day" },
      { label: "Focus", value: "AI tools" },
    ],
    image: `${OLD}/events/code-construct.webp`,
  },
  {
    id: "e-next-lap",
    title: "Next Lap",
    date: "2026",
    year: "2026",
    description:
      "The engines are warming up. Our next flagship campus event is currently being engineered in the TCB pit lane — stay tuned for what we unveil next.",
    stats: [{ label: "Status", value: "In the works" }],
    upcoming: true,
  },
];

export const seed: Content = {
  settings: {
    currentSession: SESSION,
    stats: [
      { value: 800, suffix: "+", label: "Hackathon participants", sub: "Hacksphere 2.0" },
      { value: 279, label: "Teams in one event", sub: "Ideathon → onsite" },
      { value: 21, prefix: "₹", suffix: "K+", label: "Prize pools awarded", sub: "Hacksphere + FizzBuzz" },
      { value: 55, suffix: "+", label: "Active members", sub: "Core · Execs · Members" },
    ],
  },
  members,
  achievements,
  tenures,
  events,
};
