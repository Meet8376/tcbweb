/**
 * Starting content, used until an admin saves a collection for the first time.
 * Enriched with verified member photos, GitHub/LinkedIn links, individual achievement
 * logs from the 2k25 site, and club tenure records. Editable anytime via /admin.
 */

import type { Achievement, AchievementCategory, ClubEvent, Content, Member, MemberGroup, Tenure } from "./types";

const OLD = "https://thecodebreakers2k25.vercel.app";
const photo = (file: string) => `${OLD}/team/${file}.webp`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const gh = (u: string) => (u ? `https://github.com/${u}` : undefined);
const li = (u: string) => (u ? (u.startsWith("http") ? u : `https://www.linkedin.com/in/${u}`) : undefined);

const SESSION = "2025-26";

type MemberRow = [
  name: string,
  role: string,
  file: string,
  github?: string,
  linkedin?: string,
  bio?: string,
];

function roster(group: MemberGroup, rows: MemberRow[]): Member[] {
  return rows.map(([name, role, file, github, linkedin, bio], i) => ({
    id: `m-${slug(name)}`,
    name,
    role,
    group,
    session: SESSION,
    photo: photo(file),
    github: github ? gh(github) : undefined,
    linkedin: linkedin ? li(linkedin) : undefined,
    bio,
    order: i,
  }));
}

const members: Member[] = [
  ...roster("core", [
    ["Aakarsh Verma", "President", "Aakarsh_Verma", "aakarsh-v", "aakarsh-verma-169088248", "Leading The CodeBreakers Club (2025–26). SIH 2024 Finalist and software engineering builder."],
    ["Kshirin Modi", "Vice President", "Kshirin_Modi", "kshirin007", "kshirin-modi-747ab4269", "Co-leading club strategy, cross-domain operations, and campus initiatives for 2025–26."],
    ["Harshit Sahu", "Tech Lead", "Harshit_Sahu", "HarshitSahu01", "harshit-sahu01", "Leading the Tech domain. SIH 2024 Finalist, IIT Madras Paradox Runner-Up & Python Challenge Winner."],
    ["Radha Kamalwar", "Events Lead", "Radha_Kamalwar", "radss11", "radha-ravindra-kamalwar-284b2a2aa", "Directing flagship hackathons, workshops, and campus events in the Events & PR domain."],
    ["Preshtha Ramchandani", "Content Lead", "Preshtha_Ramchandani", "preshtha0509", "preshtha-ramchandani-6513312a2", "Shaping editorial voice, event scripts, and storytelling in the Socials & Content domain."],
    ["Armaan Ahmed", "Socials Lead", "Armaan_Ahmed", "blackalpha8109", "armaanahmed15", "Driving digital campaigns, reels, and community reach in the Socials & Content domain."],
    ["Pranav Kolhe", "Graphics Lead", "Pranav_Kolhe", "padfoot156", "pranavk15", "Leading visual design, event branding, and UI aesthetics in the Graphics domain."],
    ["Nikunj Agarwal", "Publicity Lead", "Nikunj_Agarwal", "nikunjagarwal05", "nik-agrawal", "Spearheading campus outreach and public relations in the Events & PR domain."],
    ["Aaditya Hajari", "Tech Co-Lead", "Aaditya_Hajari", "adityahajari14", "aaditya-hajari", "Co-leading the Tech domain. Full-stack developer and hackathon builder."],
    ["Vivian Richard Demello", "Tech Co-Lead", "Vivian_Richard_Demello", "vynride", "viviandemello", "Co-leading the Tech domain. Competitive programmer & multi-hackathon podium finisher."],
    ["Shraddha Agrawal", "Content Co-Lead", "Shraddha_Agrawal", undefined, "shraddha-agrawal-843036346", "Co-leading editorial, scripts, and event copy in Socials & Content."],
    ["Vaishnavi Nandurkar", "Graphics Co-Lead", "Vaishnavi_Nandurkar", "glider-vinnie", "vaishnavinandurkar", "Co-leading graphic systems, posters, and creative direction in the Graphics domain."],
    ["Vyakhya Goyal", "Events Co-Lead", "Vyakhya_Goyal", "vyakhyaagoyal", "vyakhyaagoyal", "Co-leading event execution in Events & PR alongside full-stack web engineering."],
    ["Soumya Agrawal", "Events Co-Lead", "Soumya_Agrawal", "soumyyaagrawal", "soumyyaagrawal", "Co-leading event logistics, stage coordination, and participant experience in Events & PR."],
    ["Amber Shukla", "Publicity Co-Lead", "Amber_Shukla", "Shukl-amber", "embrshukla", "Co-leading PR, campus promotions, and external outreach in Events & PR."],
    ["Saee Joshi", "Publicity Co-Lead", "Saee-Joshi", "SaeeJoshi29", "saee-joshi-79914531a", "Co-leading outreach, communications, and campus visibility in Events & PR."],
    ["Diyansh Wasnik", "Socials Co-Lead", "Diyansh_Wasnik", "wasrick321", undefined, "Co-leading social media creative presence and digital drops in Socials & Content."],
  ]),
  ...roster("exec", [
    ["Abhishek Angadi", "Executive", "Abhishek_Angadi", "Shadow3456rh", "abhishek-angadi-01212a2b4", "Cloud & DevOps enthusiast contributing to TCB technical initiatives."],
    ["Aditya Yadav", "Executive", "Aditya_Yadav", "aditya-7-yadav", "aditya7yadav", "Club Executive and Infosys Software Engineer select."],
    ["Anurag Sharma", "Executive", "Anurag_Sharma", "AnuSharma1234", "anurag2005", "Executive supporting TCB technical builds and campus workshops."],
    ["Divya Tiwari", "Executive", "Divya_Tiwari", "divyatiwari-24", "divya-tiwari-81543b321", "Executive driving student initiatives and cross-domain collaboration."],
    ["Gargi Kulkarni", "Executive", "Gargi_Kulkarni", "Gargi0620", "gargi-kulkarni-22552a318", "Executive contributing across club events, tech, and community programs."],
    ["Mohd. Shayan Qureshi", "Executive", "Mohd_Shayan_Qureshi", "MohdShayan", "mohdshayan", "VNIT Summer Intern, Smackathon '25 Winner, and Infosys Software Engineer select."],
    ["Moli Agrawal", "Executive", "Moli_Agrawal", "moliagrawal", "moli-a-b99a2121b", "SIH 2024 Finalist and Opus Tech Software Engineer select."],
    ["Om Chillure", "Executive", "Om_Chillure", "OmChillure", "omchillure", "Executive and Software Engineer at xAI."],
    ["Pranit Rathkanthiwar", "Executive", "Pranit_Rathkanthiwar", "itspranit", "pranit-rathkanthiwar", "Executive and Software Engineer select at PTC."],
    ["Projjwal Mitra", "Executive", "PROJJWAL_MITRA", "PROJJWALJR", "projjwal-mitra-972b31260", "Executive supporting technical and operational workflows at TCB."],
    ["Purval Neware", "Executive", "Purval_Neware", "purvallll", "purval-neware-930011351", "Executive contributing to club projects and event execution."],
    ["Revanshu Pusadkar", "Executive", "Revanshu_Pusadkar", "Rey004", "revanshu", "Executive collaborating on TCB engineering and club showcases."],
    ["Ruchita Bhende", "Executive", "Ruchita_Bhende", "rucheesyy", "ruchita-bhende-2797002b9", "Executive supporting event management and community operations."],
    ["S. A. Balaji", "Executive", "S.A.BALAJI", "framesxsab", "singana-akhileswara-balaji", "Executive and 2nd place winner at CodeCon."],
    ["Sarvesh Bhanarkar", "Executive", "Sarvesh_Bhanarkar", "bxbx1205", "sarvesh-bhanarkar", "Executive contributing across club builds and campus events."],
    ["Shubham Agarwal", "Executive", "Shubham_Agarwal", "agarshub", "shubham-agarwal-b7b353307", "Executive and ADI Hacker House Buildathon contributor."],
    ["Vedika Bandewar", "Executive", "Vedika_Bandewar", undefined, "vedika-bandewar-b4ba56314", "Executive supporting club creative and community operations."],
    ["Siddharth Dwivedi", "Executive", "SIDDHARTH_DWIVEDI", "sidd-zero", "sidd-zero", "TBI-Ideathon 1st Place winner and IIITM-Gwalior Hacksagon top performer."],
    ["Swaraj Lakhe", "Executive", "Swaraj_Lakhe", "Swaraj5112005", "swarajlakhe", "IIITM-Gwalior Hacksagon top performer and IEEE Pune Super 30."],
    ["Janhavi Parate", "Executive", "Janhavi_Parate", "Janhavi-web", "janhavi-parate-453b66368", "Executive supporting web builds and TCB campus activities."],
  ]),
  ...roster("member", [
    ["Aaditya Gupta", "Member", "Aaditya_Gupta", "CodeAadityaGupta", "aaditya-gupta-73a608378", "National Rank 6 in Bloom Reasoning Olympiad and active TCB builder."],
    ["Aditya Umak", "Member", "Aditya_Umak", undefined, "aditya-umak-18ba3634b", "Active TCB club member exploring engineering and campus projects."],
    ["Ananya Soni", "Member", "Ananya_Soni", "programmer1927", "ananya-soni-829526393", "TCB member building software skills and participating in club sprints."],
    ["Baisakhi Parida", "Member", "Baisakhi_Parida", "BaisakhiParida2006", "baisakhi-parida-5ba818389", "TCB member contributing across development and club events."],
    ["Gurleen Kaur Dhillon", "Member", "Gurleen_Kaur_Dhillon", "dgurleenkaur21-creator", "gurleen-kaur-dhillon-239193360", "Future Tech Olympiad Bronze Medalist and SIH participant."],
    ["Harshwardhan Chhangani", "Member", "Harshwardhan_Chhangani", "Harshwardhanrc", "harshwardhan-chhangani-bab4813a0", "TCB member growing across technical and collaborative domains."],
    ["Ishanya Kejriwal", "Member", "Ishanya_Kejriwal", "Goldengrab", "ishanya-kejriwal-4a952a340", "TCB member contributing to creative and campus club projects."],
    ["Madhura Milind Askar", "Member", "Madhura_Milind_Askar", "madhuraaskar210106-bot", "madhura-askar-b32535393", "TCB member collaborating on club workshops and builds."],
    ["Meet Agrawal", "Member", "Meet_Agrawal", "Meet8376", "meet-agrawal-6696882a1", "TCB member building interactive web & engineering projects."],
    ["Meet Rajbhoj", "Member", "Meet_Rajbhoj", "meeeetttt", "meetrajbhoj", "TCB member contributing to community events and technical learning."],
    ["Mrunmayee Deshpande", "Member", "Mrunmayee_Deshpande", "MrunmayeeDeshpande", "mrunmayee-deshpande-4812b1399", "Published author, State Debate 1st Prize winner, and TCB member."],
    ["Naman Gabbur", "Member", "Naman_Gabbur", "s0dium-gUy", "naman-gabbur-35b12b388", "TCB member contributing ideas, code, and motorsport energy."],
    ["Om Supe", "Member", "Om_Supe", "omsupe15", "om-supe-69620b387", "TCB member exploring programming and developer tooling."],
    ["Rakshit Dandhare", "Member", "Rakshit_Dandhare", "daemir911", "rakshit-dandhare-a9a2b236a", "TCB member building across code and campus activities."],
    ["Samarth Paranjpe", "Member", "Samarth_Paranjpe", "samarthparanjpe8-boop", "samarth-paranjpe-9a1757381", "TCB member participating in club contests and sessions."],
    ["Suhani Dhande", "Member", "Suhani_Dhande", "SuhaniDhande", "suhanidhande", "TCB member contributing across creative and community tracks."],
    ["Suhani Nankani", "Member", "Suhani_Nankani", "suhaninankani07", "suhani-nankani-92b46a399", "TCB member collaborating in club events and workshops."],
  ]),
];

const placement = (name: string, title: string, org: string, lpa: number, lpaLabel?: string): Achievement => ({
  id: `a-${slug(name)}-${slug(org)}`,
  name,
  category: "placement",
  title,
  org,
  lpa,
  lpaLabel,
  year: "2025",
});

const win = (
  idKey: string,
  name: string,
  category: AchievementCategory,
  title: string,
  org?: string,
  position?: number,
  year = "2025",
  note?: string,
): Achievement => ({
  id: `a-${slug(name)}-${slug(idKey)}`,
  name,
  category,
  title,
  org,
  position,
  year,
  note,
});

const achievements: Achievement[] = [
  // Placements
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

  // Verified Hackathon, Competition & Event Podium Wins (recovered from the 2k25 site)
  win("sih24", "Aakarsh Verma", "hackathon", "SIH 2024 Finalist", "Smart India Hackathon", undefined, "2024"),
  win("vnit-win", "Aakarsh Verma", "other", "VNIT Winter Internship", "VNIT Nagpur", undefined, "2024"),
  win("zostel", "Aakarsh Verma", "other", "Software Intern", "Zostel", undefined, "2025"),

  win("sih24", "Harshit Sahu", "hackathon", "Smart India Hackathon 2024 Finalist", "SIH 2024", undefined, "2024"),
  win("codecode", "Harshit Sahu", "competition", "CodeCode Zonals — 2nd Runner Up", "CodeCode", 3, "2025"),
  win("paradox", "Harshit Sahu", "competition", "Paradox: Ghost In The Firewall — 1st Runner Up", "IIT Madras", 2, "2025"),
  win("iitm-py", "Harshit Sahu", "competition", "Python Coding Challenge — 1st Position", "IIT Madras", 1, "2025"),

  win("sitnovate", "Aaditya Hajari", "hackathon", "5th Winner — SITNovate Hackathon", "SIT Nagpur", 5, "2025"),
  win("techmonkeys", "Aaditya Hajari", "other", "Full Stack Developer Intern", "TechMonkeys", undefined, "2025"),

  win("technex", "Vivian Richard Demello", "competition", "Rank 3 — TechNex '25", "TechNex", 3, "2025"),
  win("sitnovate", "Vivian Richard Demello", "hackathon", "Rank 5 — SITNovate '25", "SIT Nagpur", 5, "2025"),
  win("icpc", "Vivian Richard Demello", "competition", "Rank 3 — GEEK ICPC 2.0", "GEEK ICPC", 3, "2025"),
  win("100x", "Vivian Richard Demello", "hackathon", "Semi-Finalist — 100x Engineers Buildathon", "100x Engineers", undefined, "2025"),

  win("boomin", "Vyakhya Goyal", "other", "Web Developer Intern", "Boomin Media Agency", undefined, "2025"),
  win("homeey", "Vyakhya Goyal", "other", "Full Stack Developer Intern", "Homeey", undefined, "2025"),

  win("hacksagon", "Swaraj Lakhe", "hackathon", "Top Performer — Hacksagon", "IIITM Gwalior", undefined, "2025"),
  win("super30", "Swaraj Lakhe", "other", "Super 30 Cohort", "IEEE Pune", undefined, "2025"),

  win("ideathon", "Siddharth Dwivedi", "hackathon", "1st Place — TBI Ideathon", "TBI", 1, "2025"),
  win("hacksagon", "Siddharth Dwivedi", "hackathon", "Top Performer — Hacksagon", "IIITM Gwalior", undefined, "2025"),
  win("acad", "Siddharth Dwivedi", "other", "Academic Excellence Awardee (₹10K)", "RBU", undefined, "2025"),

  win("debate", "Mrunmayee Deshpande", "event", "1st Prize — State Level Debate", "State Level", 1, "2023"),
  win("mun", "Mrunmayee Deshpande", "event", "2nd Position — MUN", "Model UN", 2, "2020"),
  win("books", "Mrunmayee Deshpande", "other", "Author (2 books) & Co-author (4 books)", "Published Works", undefined, "2024"),

  win("bloom", "Aaditya Gupta", "competition", "National Rank 6 — Bloom Reasoning Olympiad", "BloomCAP / Arihant", 6, "2024"),

  win("smackathon", "Mohd. Shayan Qureshi", "hackathon", "1st Place — Smackathon '25", "Smackathon", 1, "2025"),
  win("cryptocrux", "Mohd. Shayan Qureshi", "competition", "2nd Place — AXIS '25 Cryptocrux", "VNIT AXIS", 2, "2025"),
  win("filecoin", "Mohd. Shayan Qureshi", "hackathon", "2nd Place — Filecoin Orbit Hackathon", "Filecoin Orbit", 2, "2025"),
  win("vnit-sum", "Mohd. Shayan Qureshi", "other", "VNIT Summer Internship", "VNIT Nagpur", undefined, "2025"),

  win("fto", "Gurleen Kaur Dhillon", "competition", "Bronze Medal — Future Tech Olympiad", "Future Tech Olympiad", 3, "2024"),
  win("sih", "Gurleen Kaur Dhillon", "hackathon", "Smart India Hackathon Participant", "SIH", undefined, "2024"),

  win("dsa-cohort", "Kaivalya Maske", "competition", "Rank 37 — DSA Cohort", "DSA Cohort", undefined, "2025"),

  win("informatrix", "Abhishek Angadi", "other", "Cloud Computing & DevOps Intern", "Informatrix Ltd.", undefined, "2024"),

  win("sih24", "Moli Agrawal", "hackathon", "SIH 2024 Finalist", "Smart India Hackathon", undefined, "2024"),

  win("codecon", "S. A. Balaji", "competition", "2nd Place — CodeCon", "CodeCon", 2, "2025"),

  win("adi", "Shubham Agarwal", "hackathon", "Buildathon — ADI Hacker House", "ArweaveIndia", undefined, "2025"),
];

const tenures: Tenure[] = [
  {
    id: "t-2025-26",
    session: "2025-26",
    president: "Aakarsh Verma",
    vicePresident: "Kshirin Modi",
    teachersInCharge: [],
    highlight:
      "Launched Code Construct (hands-on AI day), restructured TCB into Tech, Graphics, Socials & Content, and Events & PR, and built the 3D showcase.",
  },
  {
    id: "t-2024-25",
    session: "2024-25",
    highlight:
      "Scaled Hacksphere 2.0 to 800+ participants & 279 teams (₹15,000 prize pool), launched Carnival Carousel (3-day tech carnival) and FizzBuzz 2.0.",
  },
  {
    id: "t-2023-24",
    session: "2023-24",
    president: "Rohit Bhojwani",
    vicePresident: "Pratham Rajbhoj",
    teachersInCharge: [],
    highlight:
      "Organized Blockchain/Web3 sessions, the 6 Companies 30 Days challenge with Arsh Goyal, coding contests, Ideathon, and Git/GitHub workshops.",
  },
  {
    id: "t-2022-23",
    session: "2022-23",
    highlight:
      "Founding campus era establishing The CodeBreakers' competitive programming culture, open-source builds, and cross-club technical support at RCOEM.",
  },
];

const events: ClubEvent[] = [
  {
    id: "e-fizzbuzz-2",
    title: "FizzBuzz 2.0",
    date: "September 2024",
    year: "2024",
    description: "A wave of enjoyment that rewarded teamwork and logic-building through friendly competition.",
    stats: [
      { label: "Team entries", value: "100+" },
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
      { value: 54, suffix: "+", label: "Active builders", sub: "Tech · Graphics · Socials · Events" },
    ],
  },
  members,
  achievements,
  tenures,
  events,
};
