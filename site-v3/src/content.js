// ─────────────────────────────────────────────────────────────
// ALL SITE CONTENT (v3). Edit this file only; the HTML is generated from it.
// Source: _Portfolio 4.pdf. Image paths are relative to /public.
//
// ADD A PROJECT: copy any object in `projects`, change the fields, and set
//   temp: "hot"  → most important, individual (solo) work
//   temp: "warm" → equally important, group work
//   temp: "cold" → other projects
// Order inside a group = order in this list. Each group's layout adapts to any count.
//
// brief: 4 lines per project. Empty lines are hidden on the live site;
// in `npm run dev` they show as yellow "To fill" tags.
// resultLabel: "Projected" for a forecast in a plan, "Outcome" for a real result.
// year: null = not in the PDF yet.
// ─────────────────────────────────────────────────────────────

export const person = {
  name: "Charmi Jain",
  role: "Digital Marketing Strategist & Brand Communicator",
  city: "Mumbai, Maharashtra",
  email: "jaincharmi2@gmail.com",
  linkedin: "https://www.linkedin.com/in/charmiranjitjain/",
  status: "Available for new roles",
  avatar: "img/avatar.webp",
  // hero credential card (most important line for recruiters)
  school: "NMIMS University, Mumbai",
  program: "PG, Digital Media & Marketing Communication",
  cgpa: "8.36",
};

const b = (brief = "", insight = "", did = "", result = "", resultLabel = "Result") => ({ brief, insight, did, result, resultLabel });
const deck = (id) => [{ label: "Open the deck", href: `https://heyzine.com/flip-book/${id}.html` }];
const drive = (id) => [{ label: "Open the deck", href: `https://drive.google.com/file/d/${id}/view` }];

// ⚠ temp values are a first guess (the PDF doesn't say which work was solo or team). Change freely.
export const projects = [
  // ── HOT: individual, most important ──
  { id: "bamboo", temp: "hot", brand: "Bamboo India", work: "Google Ads campaign & performance analysis", disc: "Performance", year: 2025,
    img: "img/bamboo-india.webp", w: 1400, h: 595, links: drive("1A87Lhx2de9D9SNLDrBZz_j6mRnGyf8yu"), brief: b("Run and analyse a Google Ads campaign for Bamboo India's bamboo water bottle, an eco-friendly alternative to plastic.",
      "The bamboo message clicked: engagement was high and cheap. But reach skewed to young men on mobile, and performance dropped off from 3 March.",
      "Ran the campaign and broke the results down by device, age, gender and day. Then set next steps: mobile-first landing pages, new creatives for women and the 35+ group, and a look into the early-March drop.",
      "10.92% CTR: 6.51K clicks from 36.7K impressions at a \u20b90.22 average CPC, on \u20b91.45K total spend.", "Outcome") },
  { id: "kitkat", temp: "hot", brand: "KitKat POPS", work: "Prop-driven content strategy for YouTube Shorts", disc: "Content", year: null,
    img: "img/kitkat-pops.webp", w: 1400, h: 784, links: [...deck("34577755ca"), { label: "Watch the Short", href: "https://youtube.com/shorts/s7fCjCPteRo" }], brief: b() },
  { id: "wix", temp: "hot", brand: "Hiranandani & Glow Up", work: "Corporate and e-commerce Wix websites", disc: "Web", year: null,
    img: "img/wix-sites.webp", w: 1400, h: 595, links: [{ label: "Hiranandani site", href: "https://jaincharmi014.wixsite.com/my-site-03" }, { label: "Glow Up site", href: "https://jaincharmi014.wixsite.com/my-site-3" }], brief: b("Build two websites on Wix for real brands: a corporate site and an e-commerce store.",
      "",
      "Hiranandani Communities: a corporate real-estate site covering residential, retail, commercial, healthcare, hospitality and education, plus projects, the founder's story and sales contacts. Glow Up: a skincare store with seven products, sale pricing, a cart and checkout flow, and testimonials.",
      "", "Result") },
  { id: "backwaters", temp: "hot", sig: "blink", brand: "Death in the Backwaters", work: "IMC launch plan for a Kerala folk-horror thriller", disc: "Strategy", year: 2026,
    img: "img/backwaters.webp", w: 1400, h: 788, links: drive("1g5_mEGVJjhcNuiI2_wdL3GIa9xcAQceh"),
    brief: b("Position a Sriram Raghavan × Fahadh Faasil thriller as India's intelligent thriller export: global festival premieres first, the domestic release after.",
      "Mystery travels further than mass marketing. The campaign doesn't ask for attention, it provokes curiosity.",
      "A full 7 Ps and POPE media plan: cryptic 10-second dark posts for True Detective and Kantara fans, a \u201cDefunct Kerala Police\u201d case-file site and handle, leaked clues on Reddit, a Spotify binaural playlist, PVR/INOX \u201cHaunted Lobby\u201d kits and evidence-bag merch.",
      "Festival acclaim abroad reverse-engineers hype at home, with an uncut festival version and a CBFC-friendly cut for India.", "Plan") },
  { id: "beyondclean", temp: "hot", sig: "ladder", brand: "BeyondClean", work: "Amazon affiliate channel on Instagram", disc: "Social", year: 2026,
    img: "img/beyondclean.webp", w: 1400, h: 788, links: [],
    brief: b("Build an Instagram affiliate page (@beyo_ndclean) on Amazon Associates for students and first-jobbers setting up home in a new city.",
      "People who move cities suddenly have to clean on their own. Every post solves one everyday cleaning problem.",
      "A three-step price ladder: a budget screen kit, an AGARO spin mop timed to Diwali deep-cleaning, and a 5-in-1 steam cleaner. Link-in-bio short links, a CTA in every caption, brand and niche hashtags.",
      "Transparent by design: every post carries #AffiliateMarketing and Instagram's AI-content label.", "Approach") },

  // ── WARM: group projects, equally important ──
  { id: "gully", temp: "warm", brand: "Gully Labs", work: "Brand communication strategy (IMC)", disc: "Strategy", year: 2026,
    img: "img/gully-labs.webp", w: 1400, h: 743, links: deck("2d283f9727"), brief: b() },
  { id: "bourbon", temp: "warm", brand: "Britannia Bourbon", work: "Digital marketing & comms campaign plan", disc: "Strategy", year: 2025,
    img: "img/britannia-bourbon.webp", w: 1400, h: 784, links: deck("039025eebf"), brief: b("Plan a 3-month digital campaign that raises Britannia Bourbon's visibility and drives sales across generations.",
      "Bourbon is passed down from grandparents to parents. To reach Gen Z, the tradition evolves: the biscuit becomes mug cakes, cheesecakes and doughnuts.",
      "Two campaigns: \u201cNostalgia with a Modern Touch\u201d (June) and \u201cTimeless Taste, Bold New Flavours\u201d (July\u2013August, with coffee and kunafa flavours, one every 15 days). Audiences split into Modernizers and Nostalgists, a week-by-week content calendar, and chef-led events from a Pooja Dhingra masterclass to a Vikas Khanna contest finale.",
      "Nostalgic sentiment, recipe saves, launch reach, flavour sentiment and UGC volume.", "KPIs") },
  { id: "bagel", temp: "warm", brand: "Borough Bagel", work: "Mumbai bagel market analysis & brand audit", disc: "Brand", year: null,
    img: "img/borough-bagel.webp", w: 1400, h: 785, links: deck("e74359ef36"), brief: b("Build the brand for Borough Bagel, a New York-style bagel shop in Bandra, and audit it against Mumbai's caf\u00e9 market.",
      "Mumbai forces a compromise: premium caf\u00e9s are good but too pricey for every day, and fast food is cheap but processed. The gap is a quality bagel at an everyday price.",
      "Competitor map (Blue Tokai, Third Wave, Tim Hortons and more), a caregiver brand archetype, a zero-waste \u201cSeed to Circle\u201d identity, points of difference and parity, a gap analysis, and a brand jingle, \u201cBorough Bagel Blues\u201d.",
      "Authentic New York bagels with a zero-waste philosophy, priced as a daily habit, not a weekend treat.", "Positioning") },
  { id: "nutribox", temp: "warm", brand: "The NUTRIBOX Trust Crisis", work: "Digital laws & ethics: crisis response and relaunch", disc: "PR & Comms", year: 2026,
    img: "img/nutribox.webp", w: 1400, h: 788, links: [],
    brief: b("A D2C snack bar sold as \u201cSugar-Free, 20g Protein\u201d through a 42K-follower fitness creator gets caught out, and #NutriboxExposed trends.",
      "Transparency isn't a feature, it's the foundation of an honest brand. The fix had to be visible, not a quiet edit.",
      "Mapped the crisis on a vision board (comments, sentiment spike, news, support inbox), then planned a three-step response: verify, clarify, relaunch.",
      "Relaunch line \u201cNo Hidden Surprises. Just Clear Nutrition.\u201d with an apology story and a clear-label carousel.", "Response") },

  // ── COLD: other projects ──
  { id: "zee", temp: "cold", brand: "ZEE Music Co.", work: "YouTube & Twitter audit + video-ads breakdown", disc: "Social", year: 2025,
    img: "img/zee-music.webp", w: 1400, h: 784, links: deck("85aaae436c"), brief: b("Audit ZEE Music Company's YouTube and Twitter presence and break down its video ads.",
      "",
      "Audited publishing patterns, Shorts usage, playlists and catalogue promotion on both platforms. Mapped YouTube ad formats to campaign objectives and designed sample promotional tweets for organic reach.",
      "", "Result") },
  { id: "influencer", temp: "cold", brand: "Influencer marketing", work: "Strategy & influencer categorisation", disc: "Social", year: null,
    img: "img/influencer.webp", w: 1400, h: 784, links: deck("e3197928db"), brief: b() },
  { id: "seo", temp: "cold", brand: "Brand SEO audit", work: "SEO & SEM audit", disc: "Performance", year: null,
    img: "img/seo-audit.webp", w: 1400, h: 595, links: deck("0f77a79538"), brief: b() },
  { id: "pr", temp: "cold", brand: "India AI Impact Summit", work: "Digital PR: press release", disc: "PR & Comms", year: 2026,
    img: "img/digital-pr.webp", w: 1400, h: 637, links: deck("1980ab4e7f"), brief: b() },
  { id: "quickbite", temp: "cold", brand: "QuickBite", work: "Mobile marketing: from installs to repeat customers", disc: "Performance", year: 2026,
    img: "img/quickbite.webp", w: 1400, h: 788, links: [],
    brief: b("Spend \u20b910 lakh in 30 days to grow a food-delivery app.",
      "The leak is after the install: 70% register but only 23% of them ever order. More installs would pour into a leaking bucket.",
      "Scored six segments and picked two (10,000 cart abandoners, 20,000 dormant customers). Push, WhatsApp and SMS sequences timed to mealtimes, with a \u20b93L reserve released on Day 10 to the best CPA.",
      "5,750 extra orders, \u20b923.7L order value, ROAS 2.4\u00d7 or better, CPA \u2264 \u20b9175.", "Projected") },
  { id: "gharflix", temp: "cold", brand: "GHARFLIX", work: "OTT advertising: a family-first streaming platform", disc: "Strategy", year: 2026,
    img: "img/gharflix.webp", w: 1400, h: 788, links: drive("1aZ9PWDLym7_EPtNJnUeSPT4ZU7lAX5PV"),
    brief: b("Launch a Hindi-first OTT platform for multi-generational Indian households.",
      "Shared viewing shouldn't need a suitability check. Win as the easiest family choice, not the biggest catalogue.",
      "A \u201cSafe for Family Time\u201d front door, licensed favourites plus two proposed originals, household profiles, mood and occasion playlists, and a checked comparison with Netflix, ZEE5, JioHotstar and SonyLIV.",
      "Free ad-supported tier, then \u20b999 a month or \u20b9799 a year.", "Model") },
];

// The three lead groups. `kind` is the solo/team tag on every card in that group.
export const groups = [
  { id: "hot", label: "Hot", deg: "94°", kind: "Solo project", title: "Hot leads", line: "My strongest work, planned and built on my own." },
  { id: "warm", label: "Warm", deg: "58°", kind: "Team project", title: "Warm leads", line: "Team projects I'm just as proud of." },
  { id: "cold", label: "Cold", deg: "22°", kind: "Project", title: "Cold leads", line: "Smaller briefs, the same frameworks." },
];

// ABOUT. skills: [name, advanced?, [project ids that used it]].
// The project lists are a first draft from the decks: confirm or edit freely.
export const about = {
  skills: [
    { g: "Social media & content", items: [
      ["Content creation", 1, ["kitkat", "beyondclean", "nutribox", "influencer", "zee"]],
      ["Platform strategy", 1, ["kitkat", "zee", "beyondclean", "quickbite", "influencer"]],
      ["Community management", 0, ["backwaters", "nutribox", "beyondclean"]] ] },
    { g: "Digital marketing", items: [
      ["Campaign planning", 1, ["bamboo", "bourbon", "backwaters", "quickbite", "gully"]],
      ["Brand audits", 1, ["bagel", "zee", "seo", "gully"]],
      ["Performance marketing", 0, ["bamboo", "seo", "quickbite", "beyondclean"]] ] },
    { g: "Research & analytics", items: [
      ["Consumer behaviour", 1, ["backwaters", "quickbite", "gharflix", "bagel", "influencer"]],
      ["Competitor analysis", 1, ["gharflix", "bagel", "seo", "zee"]],
      ["Digital analytics", 0, ["bamboo", "seo", "zee", "quickbite"]] ] },
    { g: "Brand & communication", items: [
      ["Brand strategy", 1, ["gully", "backwaters", "gharflix", "nutribox", "bourbon"]],
      ["Copywriting", 1, ["pr", "nutribox", "beyondclean", "kitkat", "wix"]],
      ["Media planning", 0, ["bourbon", "backwaters", "quickbite", "gully", "bamboo"]] ] },
  ],
  // THE JOURNEY (metro map). line: "edu" | "work". Dates are "YYYY-MM"; to: null = ongoing.
  // Add a role or degree by adding one object: the map lays itself out from the dates.
  journey: [
    { line: "edu", from: "2021-07", to: "2024-06", place: "Manipal University Jaipur", role: "Bachelor of Journalism & Mass Communication", when: "2021 – 2024", note: "CGPA 8.0 / 10" },
    { line: "work", from: "2024-06", to: "2024-08", place: "PUFF Jeans", role: "Social Media Marketing Intern · Ahmedabad", when: "Jun – Aug 2024", note: "Instagram content, captions and trend tracking for a fashion brand. Campaign posts with the design team for product drops and the End of Season Sale." },
    { line: "edu", from: "2025-07", to: "2027-05", place: "NMIMS University, Mumbai", role: "PG Program in Digital Media & Marketing Communication", when: "2025 – 2027", note: "CGPA 8.36 / 10", now: true },
    { line: "work", from: "2025-09", to: "2026-03", place: "MagTapp Technologies", role: "Social Media Executive (Intern) · Mumbai", when: "Sep 2025 – Mar 2026", note: "Managed Instagram, LinkedIn and X: planned the content calendar and made reels and carousels on app features. Wrote captions, reel scripts and launch copy in the brand voice, tracked weekly engagement to find the top formats, and quality-checked every post with the design and product teams." },
    { line: "work", from: "2026-05", to: "2026-08", place: "Brilliance Cosmocare", role: "Social Media Executive", when: "May – Aug 2026", note: "Owned Instagram, Facebook and Google My Business with two reels a day, including a 7-episode educational series: 487K+ views, 30,000 accounts reached and 8,000+ followers in 3 months. Also wrote 30+ SEO blogs (15K+ search impressions, 10+ page-1 keywords) and built 32 before-and-after case studies and a 100-page treatment catalogue." },
  ],
  // issuer picks the animated emblem: spjimr | google | hubspot | coursera | forage
  // (a new issuer needs one emblem function in src/sections/passport.js; unknown ones get a generic seal)
  certs: [
    { t: "Marketing Management", by: "S. P. Jain Institute of Management & Research", short: "SPJIMR", issuer: "spjimr", y: "", where: "Mumbai" },
    { t: "Foundations of Digital Marketing & E-commerce", by: "Google", short: "Google", issuer: "google", y: "2025", where: "Online" },
    { t: "Digital Marketing Certification", by: "HubSpot Academy", short: "HubSpot Academy", issuer: "hubspot", y: "", where: "Online" },
    { t: "Brand Management: Strategies for a Strong Brand", by: "Coursera", short: "Coursera", issuer: "coursera", y: "", where: "Online" },
    { t: "Marketing & Communication Job Simulation", by: "Forage", short: "Forage", issuer: "forage", y: "2026", where: "Online" },
  ],
};

// Text "posts" mixed into the hero feed. Every line comes from the PDF.
export const posts = [
  { tone: "ultra", label: "Question", text: "Why do audiences behave the way they do?" },
  { tone: "hi", label: "Now", text: "PG, Digital Media & Marketing · NMIMS Mumbai" },
  { tone: "ink", label: "2026", text: "Social media executive · Brilliance Cosmocare" },
  { tone: "paper", label: "Roots", text: "Journalism & mass comm · Manipal" },
  { tone: "ultra", label: "Count", text: "15 briefs · 3 roles · 5 certifications" },
  { tone: "hi", label: "Approach", text: "Structure for creativity. Curiosity for data." },
];
