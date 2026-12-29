// ---------------------------------------------------------------------------
// SEED CONTENT — only used until the first save from /admin (or when Redis is
// not configured, e.g. a fresh local checkout). Live content is edited in the
// admin portal and stored in Redis; you don't need to touch this file.
// ---------------------------------------------------------------------------

import type { Achievement, PortfolioContent, Project, Resume, SkillGroup, WorkExperience } from "./types";

const profile = {
  name: "Yap Yu Jie",
  alias: "Alex Yap",
  handle: "413x",
  machine: "DESKTOP-LMHGNC5",
  role: "Final-year student, UTAR",
  eyebrow: "// M×K array, τc = coherence interval",
  headline: "builds systems that",
  headlineAccent: "route signal",
  headlineTail: "— through antennas, code, and networks.",
  lead: "Final-year student at UTAR working on Massive MIMO for IoT connectivity, with side projects spanning AI runtimes, security tooling, and applied software. Goes by Alex Yap, or just 413x.",
  email: "alexyap317714@gmail.com",
};



const about = {
  tag: "01 — About",
  heading: "Signal processing by day, whatever breaks by night.",
  paragraphs: [
    "I'm a student at Universiti Tunku Abdul Rahman (UTAR), currently finishing a Final Year Project on RS-Reuse Massive MIMO for IoT connectivity — balancing low latency, low power, and spectral efficiency through a closed-form SINR framework with MR/ZF combining and channel-inversion power control.",
    "Outside the FYP, I build things that don't fit neatly into a syllabus: a local-first AI runtime for a hackathon, a gamified Linux & Bash learning app, and forensic-investigation workflows for my ethical hacking coursework. I prefer targeted, working fixes over rewrites, and I'd rather ship a rough dashboard than polish a slide deck.",
  ],
};

const coursework = [
  { code: "UCCN3084", title: "Ethical Hacking & Digital Forensics" },
  { code: "UCCD2063", title: "Artificial Intelligence Techniques (AIT)" },

  { code: "FYP", title: "Massive MIMO for IoT Connectivity" },
];

const projects: Project[] = [
  {
    tag: "FYP",
    title: "Massive MIMO for IoT Connectivity",
    description:
      "Final Year Project investigating massive MIMO as an enabler for large-scale IoT connectivity. Explores grant-based (SUCRe) and grant-free access protocols to handle sporadic uplink traffic from thousands of devices, alongside singular-vector precoding and non-coherent detection for ultra-reliable low-latency links under imperfect CSI. Also examines cross-layer PHY/MAC integration and network slicing trade-offs across eMBB, URLLC, and mMTC.",
    problem: "Large-scale IoT means sporadic uplink traffic from thousands of devices that need low latency and low power.",
    solution:
      "Compares grant-based (SUCRe) and grant-free access over massive MIMO under imperfect CSI, using a closed-form SINR framework with MR/ZF combining and channel-inversion power control.",
    outcome: "An analysis of the latency, power and spectral-efficiency trade-offs, including network slicing across eMBB, URLLC and mMTC.",
    pills: ["MATLAB", "Signal Processing", "IEEE format", "Massive MIMO", "IoT Connectivity", "Hybrid Access Protocols", "Power Control", "Cross-Layer Optimization", "Network Slicing"],
    status: "In progress",
    // PDF only; the website keeps the full description above.
    resumeSummary:
      "Investigating Massive MIMO for large-scale IoT: grant-based (SUCRe) vs grant-free access under imperfect CSI.\nClosed-form SINR with MR/ZF combining and power control, balancing latency, power and spectral efficiency.",
  },
  {
    tag: "Hackathon",
    title: "GuildHouse — AMD Developer Hackathon ACT II",
    description:
      "Developed as a team project, this is a local-first, multi-tenant AI runtime where domain assistants are defined as hot-swappable YAML packs, routed through a two-tier confidence-gated pipeline with an append-only audit ledger. Submitted to the Unicorn Track.",
    problem: "Running several domain-specific AI assistants for multiple tenants locally, with an auditable record of what each one did.",
    solution: "Assistants are hot-swappable YAML packs, routed through a two-tier confidence-gated pipeline with an append-only audit ledger.",
    outcome: "Submitted by the team to the Unicorn Track of AMD Developer Hackathon ACT II.",
    pills: ["AI Runtime", "YAML config", "Routing"],
    status: "Complete",
  },
  {
    tag: "Web App",
    title: "Linux & Bash Academy",
    description:
      "A gamified React app for learning the command line — four modules, three question types including a live terminal simulator, plus XP, badges, and per-module score tracking.",
    problem: "Learning the command line from documentation alone gives little practice or feedback.",
    solution: "A React app with four modules and three question types, including a live terminal simulator.",
    outcome: "A complete learning app with XP, badges and per-module score tracking.",
    pills: ["React", "Gamification"],
    status: "Complete",
  },

  {
    tag: "Coursework",
    title: "Project Helios",
    description:
      "A fictional forensic investigation built for Ethical Hacking & Digital Forensics — a full case backstory, timeline, and steganography artifact, worked through with FTK Imager, Autopsy, Steghide, and ExifTool.",
    problem: "Practising a full forensic investigation needs a realistic case with evidence to find.",
    solution: "A fictional case with backstory, timeline and steganography artifact, examined with FTK Imager, Autopsy, Steghide and ExifTool.",
    outcome: "Coursework for Ethical Hacking & Digital Forensics, in progress.",
    pills: ["Digital Forensics", "Steganography"],
    status: "In progress",
  },
];

const stats = [
  { value: String(projects.length), label: "projects shipped" },
  { value: "3", label: "optimization objectives, 1 FYP" },
  { value: String(projects.filter((p) => p.tag === "Hackathon").length), label: "hackathon submission" },
];

const workExperience: WorkExperience[] = [
  {
    role: "Part Time PC Assembly Technician",
    company: "SNS Network (M) Sdn. Bhd.",
    period: "June-2026-June-2026",
    location: "Ipoh, Perak",
    bullets: [
      "Assemble and configure PC systems for customers.",
      "Troubleshoot hardware and software issues and fix it as soon as possible",
      "Providing technical support and assistance to customers.",
    ],
  },

  {
    role: "IT Intern",
    company: "Wealth Mastery Academy Sdn. Bhd.",
    period: "Oct-2025-Jan-2026",
    location: "Gurney Tower, Penang",
    bullets: [
      "Maintained 100% uptime for internal systems and the Marketer CRM through proactive technical support.",
      "Performed manual QA testing for new system releases and documented bug fixes.",
      "Cleaned and audited CRM database records to improve data accuracy and reliability.",
      "Developed standardized test cases and documentation to streamline workflows between developers and support.",
    ],
  },
];

const achievements: Achievement[] = [
  {
    title: "AMD Developer Hackathon ACT II",
    category: "Hackathon",
    result: "Participant — Unicorn Track",
    organizer: "AMD",
    period: "",
    description: "Built GuildHouse as a team: a local-first, multi-tenant AI runtime with hot-swappable YAML domain packs.",
    evidence: [
      { label: "Certificate", url: "/certificates/AMD Developer Hackathon_ ACT II-certificate.jpg" },
    ],
  },
];

const skillGroups: SkillGroup[] = [
  {
    category: "Wireless & Signal",
    items: ["MATLAB", "Simulink", "Massive MIMO", "SINR modeling"],
  },
  {
    category: "Security & Forensics",
    items: ["FTK Imager", "Autopsy", "Steghide", "ExifTool"],
  },
  {
    category: "Software & AI",
    items: ["React", "Python", "LLM routing", "YAML config systems"],
    certificate: {
      title: "GuildHouse — AMD Developer Hackathon ACT II",
      issuer: "AMD Developer Hackathon",
      image: "/certificates/AMD Developer Hackathon_ ACT II-certificate.jpg",
    },
  },
];

const socials = [
  { icon: "[gh]", name: "GitHub", handle: "AMOLEDArekkusu", href: "https://github.com/AMOLEDArekkusu" },
  { icon: "[in]", name: "LinkedIn", handle: "yap-yu-jie", href: "https://www.linkedin.com/in/yu-jie-yap-110706253/" },
  { icon: "[ig]", name: "Instagram", handle: "413x_y4p.official", href: "https://www.instagram.com/413x_y4p.official/" },
  { icon: "[@]", name: "Email", handle: profile.email, href: `mailto:${profile.email}` },
];

// Fill in degree / dates / phone in /admin → Resume before sending the PDF out.
const resume: Resume = {
  title: "",
  phone: "",
  location: "Malaysia",
  summary: "",
  education: [
    {
      degree: "",
      institution: "Universiti Tunku Abdul Rahman (UTAR)",
      period: "",
      location: "Malaysia",
      details: [],
    },
  ],
  includeCoursework: true,
  includeProjects: true,
  includeAchievements: true,
  additionalInfo: "",
  skillOrder: [],
};

export const defaultContent: PortfolioContent = {
  profile,
  about,
  coursework,
  projects,
  stats,
  workExperience,
  achievements,
  skillGroups,
  socials,
  resume,
};
