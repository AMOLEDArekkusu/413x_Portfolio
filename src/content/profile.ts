// ---------------------------------------------------------------------------
// Edit everything below to make this your own. Nothing else in the codebase
// needs to change to update copy, links, or the content grid.
// ---------------------------------------------------------------------------

export const profile = {
  name: "Jamie Alcaraz",
  pronouns: "she/her",
  role: "Junior · Communications & Digital Media",
  school: "State University, Class of 2027",
  location: "Based in Austin, TX",
  tagline: "I turn scroll-stopping ideas into stories people actually finish.",
  bio: "Third-year comms student obsessed with the mechanics of a good feed — pacing, sound, the half-second hook. I run content for two campus orgs, freelance for a handful of small brands, and spend the rest of my time reverse-engineering why certain videos travel and others don't.",
  email: "hello@jamiealcaraz.com",
  resumeUrl: "#",
  avatarInitials: "JA",
};

export const stats = [
  { value: "2.4M", label: "Views generated (12 mo)" },
  { value: "38K", label: "Followers across platforms" },
  { value: "60+", label: "Pieces of content shipped" },
  { value: "6", label: "Brand collaborations" },
];

export const socials = [
  { label: "Instagram", handle: "@jamie.creates", href: "#" },
  { label: "TikTok", handle: "@jamiemakesit", href: "#" },
  { label: "YouTube", handle: "Jamie Alcaraz", href: "#" },
  { label: "LinkedIn", handle: "in/jamiealcaraz", href: "#" },
];

export const focusAreas = [
  {
    number: "01",
    title: "Short-form video",
    description:
      "Hooks, pacing, and edits built for the first three seconds — scripted, shot, and cut end to end.",
  },
  {
    number: "02",
    title: "Content strategy",
    description:
      "Calendars, campaign arcs, and platform-specific plans that turn one idea into a week of posts.",
  },
  {
    number: "03",
    title: "Community & growth",
    description:
      "Reading the comments, testing hooks, and tracking what a platform's algorithm actually rewards.",
  },
  {
    number: "04",
    title: "Brand partnerships",
    description:
      "Pitching, negotiating, and delivering campaigns that sound like the creator, not the client.",
  },
];

export type FeedPost = {
  id: string;
  platform: "Instagram" | "TikTok" | "YouTube";
  title: string;
  description: string;
  metric: string;
  tag: string;
};

export const feedPosts: FeedPost[] = [
  {
    id: "post-1",
    platform: "TikTok",
    title: "Campus move-in week, in 45 seconds",
    description:
      "Series recap edited overnight for the orientation team — became the org's highest-performing post of the year.",
    metric: "1.1M views",
    tag: "Video series",
  },
  {
    id: "post-2",
    platform: "Instagram",
    title: "Small-batch coffee shop rebrand teaser",
    description:
      "Three-post carousel plus reel for a local roaster's launch weekend, shot on location.",
    metric: "24K reach",
    tag: "Brand partner",
  },
  {
    id: "post-3",
    platform: "YouTube",
    title: "\"A week in the life\" vlog format",
    description:
      "Long-form pilot testing a slower, narrative-driven format outside the usual short-form cadence.",
    metric: "48K views",
    tag: "Format test",
  },
  {
    id: "post-4",
    platform: "TikTok",
    title: "Study-with-me livestream series",
    description:
      "Recurring weekly stream that grew a small, consistent community during finals season.",
    metric: "312K views",
    tag: "Community",
  },
  {
    id: "post-5",
    platform: "Instagram",
    title: "Student org recruitment push",
    description:
      "Meme-forward carousel that quadrupled applications over the previous semester's cycle.",
    metric: "9.8K likes",
    tag: "Campaign",
  },
  {
    id: "post-6",
    platform: "YouTube",
    title: "Behind the algorithm: a mini explainer",
    description:
      "Video essay breaking down platform pacing for a comms class final project.",
    metric: "15K views",
    tag: "Personal project",
  },
];

export const tickerWords = [
  "Content Strategy",
  "Short-Form Video",
  "Copywriting",
  "Community Management",
  "Analytics",
  "Brand Voice",
  "Photography",
  "Editing",
];
