// ---------------------------------------------------------------------------
// Edit everything below to make this your own. Nothing else in the codebase
// needs to change to update copy, links, or the content grid.
// ---------------------------------------------------------------------------

export const profile = {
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



export const about = {
  tag: "01 — About",
  heading: "Signal processing by day, whatever breaks by night.",
  paragraphs: [
    "I'm a student at Universiti Tunku Abdul Rahman (UTAR), currently finishing a Final Year Project on RS-Reuse Massive MIMO for IoT connectivity — balancing low latency, low power, and spectral efficiency through a closed-form SINR framework with MR/ZF combining and channel-inversion power control.",
    "Outside the FYP, I build things that don't fit neatly into a syllabus: a local-first AI runtime for a hackathon, a gamified Linux & Bash learning app, and forensic-investigation workflows for my ethical hacking coursework. I prefer targeted, working fixes over rewrites, and I'd rather ship a rough dashboard than polish a slide deck.",
  ],
};

export const coursework = [
  { code: "UCCN3084", title: "Ethical Hacking & Digital Forensics" },
  { code: "UCCD2063", title: "Artificial Intelligence Techniques (AIT)" },

  { code: "FYP", title: "Massive MIMO for IoT Connectivity" },
];

export type Project = {
  tag: string;
  title: string;
  description: string;
  pills: string[];
  status: "In progress" | "Complete" | "Submitted";
};

export const projects: Project[] = [
  {
    tag: "FYP",
    title: "Massive MIMO for IoT Connectivity",
    description:
      "Final Year Project investigating massive MIMO as an enabler for large-scale IoT connectivity. Explores grant-based (SUCRe) and grant-free access protocols to handle sporadic uplink traffic from thousands of devices, alongside singular-vector precoding and non-coherent detection for ultra-reliable low-latency links under imperfect CSI. Also examines cross-layer PHY/MAC integration and network slicing trade-offs across eMBB, URLLC, and mMTC.",
    pills: ["MATLAB", "Signal Processing", "IEEE format", "Massive MIMO", "IoT Connectivity", "Hybrid Access Protocols", "Power Control", "Cross-Layer Optimization", "Network Slicing"],
    status: "In progress",
  },
  {
    tag: "Hackathon",
    title: "GuildHouse — AMD Developer Hackathon ACT II",
    description:
      "Developed as a team project, this is a local-first, multi-tenant AI runtime where domain assistants are defined as hot-swappable YAML packs, routed through a two-tier confidence-gated pipeline with an append-only audit ledger. Submitted to the Unicorn Track.",
    pills: ["AI Runtime", "YAML config", "Routing"],
    status: "Complete",
  },
  {
    tag: "Web App",
    title: "Linux & Bash Academy",
    description:
      "A gamified React app for learning the command line — four modules, three question types including a live terminal simulator, plus XP, badges, and per-module score tracking.",
    pills: ["React", "Gamification"],
    status: "Complete",
  },

  {
    tag: "Coursework",
    title: "Project Helios",
    description:
      "A fictional forensic investigation built for Ethical Hacking & Digital Forensics — a full case backstory, timeline, and steganography artifact, worked through with FTK Imager, Autopsy, Steghide, and ExifTool.",
    pills: ["Digital Forensics", "Steganography"],
    status: "In progress",
  },
];

export const stats = [
  { value: String(projects.length), label: "projects shipped" },
  { value: "3", label: "optimization objectives, 1 FYP" },
  { value: String(projects.filter((p) => p.tag === "Hackathon").length), label: "hackathon submission" },
];

export type WorkExperience = {
  role: string;
  company: string;
  period: string;
  location?: string;
  bullets: string[];
};

// TODO: replace with real work history. This placeholder keeps the
// Experience tab non-empty until entries are filled in.
export const workExperience: WorkExperience[] = [
  {
    role: "Part Time PC Assembly Technician",
    company: "SNS Network(M) Sdn.Bhd",
    period: "June-2026-June-2026",
    location: "Ipoh,Perak",
    bullets: [
      "Assemble and configure PC systems for customers.",
      "Troubleshoot hardware and software issues and fix it as soon as possible",
      "Providing technical support and assistance to customers.",
    ],
  },

  {
    role: "IT Intern",
    company: "Wealth Mastery Academy Sdn.Bhd ",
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

export type SkillGroup = {
  category: string;
  items: string[];
  // Optional: lets a skill group card open a modal showing proof of completion
  // (e.g. a hackathon certificate). Drop the image in /public/certificates
  // and point `image` at it — until then the modal renders a placeholder.
  certificate?: {
    title: string;
    issuer: string;
    image: string | null;
  };
};

export const skillGroups: SkillGroup[] = [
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

export const socials = [
  { icon: "[gh]", name: "GitHub", handle: "AMOLEDArekkusu", href: "https://github.com/AMOLEDArekkusu" },
  { icon: "[in]", name: "LinkedIn", handle: "yap-yu-jie", href: "https://www.linkedin.com/in/yu-jie-yap-110706253/" },
  { icon: "[ig]", name: "Instagram", handle: "413x_y4p.official", href: "https://www.instagram.com/413x_y4p.official/" },
  { icon: "[@]", name: "Email", handle: profile.email, href: `mailto:${profile.email}` },
];
