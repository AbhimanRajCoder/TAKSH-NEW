import type { TakshEvent } from "@/lib/events";

export const MANIFESTO_STATS = [
  { value: "1,000+", label: "Expected attendees" },
  { value: "20–25", label: "Target startups" },
  { value: "3", label: "National competitions" },
  { value: "₹2 Lakh", label: "Proposed prize pool" },
];

export interface Speaker {
  id: string;
  name: string;
  role: string;
  org: string;
  tag: string;
  photo: string;
  featured?: boolean;
  bio: string;
}

export const FEATURED_SPEAKER: Speaker = {
  id: "aman-gupta",
  name: "Aman Gupta",
  role: "Co-Founder & CMO",
  org: "boAt Lifestyle · Shark Tank India",
  tag: "HEADLINER · KEYNOTE",
  photo: "/speakers/aman_gupta2.png",
  featured: true,
  bio: "Building one of India's most iconic consumer-tech brands from the ground up—ambition, brand obsession, and scaling for Gen-Z India.",
};

export const ECOSYSTEM_SPEAKERS: Speaker[] = [
  {
    id: "nitish-venkatraman",
    name: "Nitish Krishna Ganesan Venkatraman",
    role: "General Partner & Venture Mentor",
    org: "AquaTerra Capital · SharkSphere",
    tag: "VENTURE CAPITAL",
    photo: "/speakers/nitish_krishna.jpg",
    bio: "Advising early-stage founders on capital-raising strategy, supply chain scaling, and institutional unit economics.",
  },
  {
    id: "madhurima-agarwal",
    name: "Madhurima Agarwal",
    role: "Ecosystem & Startup Leader",
    org: "SharkSphere Masterclass",
    tag: "ECOSYSTEM",
    photo: "/speakers/madhurima_agarwal.jpg",
    bio: "Mentoring student founders on enterprise partnerships, product positioning, and scaling early-stage ventures.",
  },
  {
    id: "vaibhav-domkundwar",
    name: "Vaibhav Domkundwar",
    role: "Founder & Seed Investor",
    org: "Better Capital · SharkSphere",
    tag: "SEED INVESTOR",
    photo: "/speakers/vaibhav_domkundwar.jpg",
    bio: "Backing category-defining Indian founders at day zero and helping teams sharpen product-market fit.",
  },
  {
    id: "aditi-jaitly",
    name: "Aditi Jaitly",
    role: "Venture & Growth Operator",
    org: "SharkSphere Masterclass",
    tag: "GROWTH",
    photo: "/speakers/aditi_jaitly.jpg",
    bio: "Unpacking early distribution playbooks, customer discovery, and go-to-market execution for new startups.",
  },
  {
    id: "nikhil-malankar",
    name: "Nikhil Malankar",
    role: "Founder & Tech Builder",
    org: "GameEon · SharkSphere",
    tag: "PRODUCT & TECH",
    photo: "/speakers/nikhil_malankar.jpg",
    bio: "Building interactive digital products from India for the world with lean, execution-focused teams.",
  },
  {
    id: "vivek-sridhar",
    name: "Vivek Sridhar",
    role: "CTO & Developer Advocate",
    org: "Microsoft · SharkSphere",
    tag: "CLOUD & AI",
    photo: "/speakers/vivek_sridhar.jpeg",
    bio: "Empowering student builders to architect scalable cloud-native and AI-powered applications.",
  },
];

/** Hosts of earlier Shark Sphere masterclasses. Source: ecosystem.shark-sphere.com */
export const PAST_SPEAKERS = [
  {
    name: "Udit Goyal",
    role: "COO",
    org: "Google Cloud India",
    photo: "/speakers/past/udit_goyal.webp",
    linkedin: "https://www.linkedin.com/in/uditgoyal/",
  },
  {
    name: "Dr. Anil K. Khandelwal",
    role: "Chairman & Managing Director",
    org: "Bank of Baroda",
    photo: "/speakers/past/anil_khandelwal.webp",
    linkedin: "https://www.linkedin.com/in/dr-anil-k-khandelwal-19b54334/",
  },
  {
    name: "Shashank Tomar",
    role: "Scientist, URSC",
    org: "ISRO",
    photo: "/speakers/past/shashank_tomar.webp",
    linkedin: "https://www.linkedin.com/in/shashank-tomar-1a4b6a248/",
  },
  {
    name: "Onkar Inamdar",
    role: "VP Engineering",
    org: "Mastercard",
    photo: "/speakers/past/onkar_inamdar.webp",
    linkedin: "https://www.linkedin.com/in/onkarinamdar/",
  },
  {
    name: "Amol Dhondse",
    role: "Chief Architect",
    org: "IBM",
    photo: "/speakers/past/amol_dhondse.webp",
    linkedin: "https://www.linkedin.com/in/amoldhondse",
  },
  {
    name: "Himani Apte",
    role: "Senior Engineering Leader",
    org: "Google",
    photo: "/speakers/past/himani_apte.webp",
    linkedin: "https://www.linkedin.com/in/himaniapte/",
  },
  {
    name: "Rakshit Suri",
    role: "Director of Product",
    org: "Walmart",
    photo: "/speakers/past/rakshit_suri.webp",
    linkedin: "https://www.linkedin.com/in/rakshitsuri",
  },
  {
    name: "Akhil Chugh",
    role: "Director of Product",
    org: "Adobe",
    photo: "/speakers/past/akhil_chugh.webp",
    linkedin: "https://www.linkedin.com/in/akhilchugh/",
  },
  {
    name: "Murali Krishna",
    role: "Director of Engineering",
    org: "Visa",
    photo: "/speakers/past/murali_krishna.webp",
    linkedin: "https://www.linkedin.com/in/murali-krishna-923b7326/",
  },
  {
    name: "Shyam Musuvathi",
    role: "Director of Product Management",
    org: "Freshworks",
    photo: "/speakers/past/shyam_musuvathi.webp",
    linkedin: "https://www.linkedin.com/in/shyam-musuvathi/",
  },
  {
    name: "Anil Gorti",
    role: "Head of Product",
    org: "Upwork",
    photo: "/speakers/past/anil_gorti.webp",
    linkedin: "https://www.linkedin.com/in/anilgorti/",
  },
  {
    name: "Dr. Abhishek Gupta",
    role: "Associate Professor",
    org: "The Ohio State University",
    photo: "/speakers/past/abhishek_gupta.webp",
    linkedin: "https://www.linkedin.com/in/abhishek-gupta-profile/",
  },
];

export interface Sponsor {
  name: string;
  /** For example "Title Sponsor" or "Community Partner". */
  tier: string;
  /** Path in /public, for example "/sponsors/acme.svg". */
  logo: string;
  url: string;
}

/** Add confirmed sponsors here. The sponsors page shows an open call while this list is empty. */
export const SPONSORS: Sponsor[] = [];

const EVENT_DEFAULTS = {
  about: "",
  details: "Teams of 2–4 · NST Pune",
  unstop_url: null,
  prizes: [],
  announcements: [],
  contacts: [],
  faqs: [],
  published: true,
};

/** Shown only when Supabase is not configured. The live events are in the Supabase `events` table. */
export const FALLBACK_EVENTS: TakshEvent[] = [
  {
    ...EVENT_DEFAULTS,
    id: "karobaar",
    slug: "karobaar",
    name: "Karobaar: The CEO Challenge",
    category: "Startup Pitch",
    tagline: "Think Like a Founder. Pitch Like a CEO.",
    details: "Teams of 1–5 · ₹399 per team · Hybrid",
    prize: "Up to ₹50,000",
    summary:
      "The flagship startup pitch competition of Taksh'27. Submit your pitch deck and video online, then pitch live to founders and investors at the finale.",
    poster_url: "/posters/venture-forge.webp",
    schedule: [
      { title: "Round 1 opens", detail: "30 Dec 2026 · Online" },
      { title: "Round 1 closes", detail: "17 Jan 2027, 11:59 PM IST" },
      { title: "Finalists announced", detail: "20 Jan 2027 · Up to 8–10 teams" },
      { title: "Grand Finale", detail: "29 Jan 2027 · NST Pune" },
    ],
    rules: [
      "Open to current school, UG and PG students.",
      "₹399 per team, strictly non-refundable. Covers Round 1 only.",
      "All members of a finalist team attend the finale in person.",
    ],
    sort_order: 1,
  },
  {
    ...EVENT_DEFAULTS,
    id: "brandstorm",
    slug: "brandstorm",
    name: "BrandStorm",
    category: "Marketing",
    tagline: "Build the brand. Win the market.",
    prize: "₹40,000",
    summary:
      "Craft an unforgettable positioning, go-to-market campaign, and market narrative for a breakthrough product.",
    poster_url: "/posters/brand-storm.webp",
    schedule: [
      { title: "Campaign concept", detail: "Online" },
      { title: "GTM & creative pitch", detail: "Online" },
      { title: "Grand finale", detail: "Top 6 teams · NST Pune" },
    ],
    rules: [
      "Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.",
      "Evaluated on market insight, distribution strategy, and creative execution.",
      "Prize pool figures represent proposed competition awards.",
    ],
    sort_order: 2,
  },
];

export const VENTURE_INITIATIVES = [
  {
    id: "investor-arena",
    title: "Investor Arena",
    description:
      "Pitch your startup to investors. Receive feedback and explore potential opportunities.",
    target: "Proposed 6–8 shortlisted startups",
  },
  {
    id: "startup-dealroom",
    title: "Startup Dealroom",
    description:
      "Curated one-on-one meetings with investors, mentors and industry professionals.",
    target: "Proposed 10–15 selected startups",
  },
  {
    id: "emerging-ventures",
    title: "Emerging Ventures Showcase",
    description:
      "Discover emerging startups, explore products and meet the people building them.",
    target: "Target of 20–25 startups",
  },
  {
    id: "mentor-hours",
    title: "Mentor Hours",
    description:
      "Get practical guidance on product, technology, finance, marketing and startup operations.",
    target: "Curated founder advisory slots",
  },
];

export const SPEAKERS = [
  { name: "To be announced", role: "Featured Keynote", track: "The Grand Stage" },
  { name: "To be announced", role: "Startup Founder", track: "The Founder's Council" },
  { name: "To be announced", role: "Industry Expert", track: "The Knowledge Chamber" },
];

export const AGENDA_ITEMS = [
  { step: "01", title: "Opening ceremony" },
  { step: "02", title: "Founder keynote and conversations" },
  { step: "03", title: "Parallel learning experiences" },
  { step: "04", title: "Startup showcase and networking" },
  { step: "05", title: "Investor Arena and competition finals" },
  { step: "06", title: "Dealroom and Mentor Hours" },
  { step: "07", title: "Awards and closing ceremony" },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "who-can-attend",
    question: "Who can attend TAKSH 2027?",
    answer:
      "University students, aspiring student founders, early-stage startup teams, mentors, and investors from across India are welcome to attend. General attendee passes and startup applications are open separately.",
  },
  {
    id: "team-size",
    question: "What is the team size for national competitions?",
    answer:
      "Karobaar takes teams of 1 to 5 members, so you can enter alone. BrandStorm takes teams of 2 to 4 members. Inter-college teams are allowed in both.",
  },
  {
    id: "online-vs-offline",
    question: "Are the competitions online or offline?",
    answer:
      "Preliminary rounds are conducted online. Shortlisted teams (up to 8–10 for Karobaar, 6 for BrandStorm) are invited for the offline Grand Finale at Newton School of Technology (NST), Pune on 29 January 2027.",
  },
  {
    id: "accommodation",
    question: "Will accommodation be provided for outstation finalists?",
    answer:
      "Limited campus-adjacent accommodation guidance and partner stay options will be shared with shortlisted finalists once results are announced. Final logistics details are to be confirmed.",
  },
  {
    id: "startup-deadline",
    question: "When is the startup application deadline?",
    answer:
      "Dummy date for preview: Startup applications for the Investor Arena, Startup Dealroom, and Emerging Ventures Showcase close on 10 January 2027. Selected ventures will be notified directly by the Shark Sphere team.",
  },
];
