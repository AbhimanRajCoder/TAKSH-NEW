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

export interface Competition {
  id: "ventureforge" | "casex" | "brandstorm";
  index: string;
  name: string;
  tagline: string;
  prize: string;
  summary: string;
  modelUrl: string;
  rounds: { step: string; title: string; format: string }[];
  rules: string[];
}

export const COMPETITIONS: Competition[] = [
  {
    id: "ventureforge",
    index: "01 / ENTREPRENEURSHIP",
    name: "VentureForge",
    tagline: "From problem to venture.",
    prize: "₹1,00,000",
    summary:
      "Identify a real-world problem and develop a viable, scalable startup idea from zero to pitch-ready.",
    modelUrl: "/models/rocket-sculpture.glb",
    rounds: [
      { step: "01", title: "Idea submission", format: "Online" },
      { step: "02", title: "Venture presentation", format: "Online" },
      { step: "03", title: "Grand finale", format: "Top 6 teams · NST Pune" },
    ],
    rules: [
      "Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.",
      "Original problem statement, market validation, and revenue/impact model required.",
      "Top 6 shortlisted teams pitch live before founders and investors.",
    ],
  },
  {
    id: "casex",
    index: "02 / BUSINESS STRATEGY",
    name: "CaseX",
    tagline: "Think strategically. Solve real business problems.",
    prize: "₹60,000",
    summary:
      "Dissect high-stakes operational, product, and growth dilemmas faced by modern Indian enterprises.",
    modelUrl: "/models/chess-sculpture.glb",
    rounds: [
      { step: "01", title: "Case brief submission", format: "Online" },
      { step: "02", title: "Strategy defense", format: "Online" },
      { step: "03", title: "Grand finale", format: "Top 6 teams · NST Pune" },
    ],
    rules: [
      "Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.",
      "Evaluated on structured problem framing, unit economics, and execution roadmap.",
      "Live Q&A with strategy leaders at NST Pune on 29 January 2027.",
    ],
  },
  {
    id: "brandstorm",
    index: "03 / MARKETING",
    name: "BrandStorm",
    tagline: "Build the brand. Win the market.",
    prize: "₹40,000",
    summary:
      "Craft an unforgettable positioning, go-to-market campaign, and market narrative for a breakthrough product.",
    modelUrl: "/models/megaphone-sculpture.glb",
    rounds: [
      { step: "01", title: "Campaign concept", format: "Online" },
      { step: "02", title: "GTM & creative pitch", format: "Online" },
      { step: "03", title: "Grand finale", format: "Top 6 teams · NST Pune" },
    ],
    rules: [
      "Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.",
      "Evaluated on market insight, distribution strategy, and creative execution.",
      "Prize pool figures represent proposed competition awards.",
    ],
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
      "All three national competitions—VentureForge, CaseX, and BrandStorm—require teams of 2 to 4 members. Inter-college and cross-disciplinary teams are allowed.",
  },
  {
    id: "online-vs-offline",
    question: "Are the competitions online or offline?",
    answer:
      "Preliminary rounds (idea submission and virtual presentation) are conducted online. The top 6 shortlisted teams in each competition are invited for the offline Grand Finale at Newton School of Technology (NST), Pune on 29 January 2027.",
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
