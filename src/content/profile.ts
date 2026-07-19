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

export const stats = [
  { value: "5", label: "projects shipped" },
  { value: "3", label: "optimization objectives, 1 FYP" },
  { value: "1", label: "hackathon submission" },
];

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
      "RS-Reuse framework for IIoT devices, grounded in an IEEE TCCN paper. A MATLAB GUI dashboard visualizes three correlated objectives — latency, power, spectral efficiency — from a closed-form SINR expression, with a full IEEE-format thesis document alongside it.",
    pills: ["MATLAB", "Signal Processing", "IEEE format"],
    status: "In progress",
  },
  {
    tag: "Hackathon",
    title: "GuildHouse — AMD Developer Hackathon ACT II",
    description:
      "Developed as a team project, this is a local-first, multi-tenant AI runtime where domain assistants are defined as hot-swappable YAML packs, routed through a two-tier confidence-gated pipeline with an append-only audit ledger. Submitted to the Unicorn Track.",
    pills: ["AI Runtime", "YAML config", "Routing"],
    status: "Submitted",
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
    tag: "FYP2",
    title: "SWIPT Dashboard",
    description:
      "A Lyapunov-based adaptive SWIPT system for IoT nodes, rebuilt as a pure MATLAB dashboard with scrollable slider panels and a fixed control strip for live parameter tuning.",
    pills: ["MATLAB", "SWIPT"],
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

export const skillGroups = [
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
  },
];

export const socials = [
  { icon: "[gh]", name: "GitHub", handle: "AMOLEDArekkusu", href: "https://github.com/AMOLEDArekkusu" },
  { icon: "[in]", name: "LinkedIn", handle: "yap-yu-jie", href: "https://www.linkedin.com/in/yu-jie-yap-110706253/" },
  { icon: "[ig]", name: "Instagram", handle: "413xy4p_6ol", href: "https://www.instagram.com/413xy4p_6ol/" },
  { icon: "[@]", name: "Email", handle: profile.email, href: `mailto:${profile.email}` },
];
