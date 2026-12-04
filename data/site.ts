/**
 * Single source of truth for site copy and company facts.
 * Components read from here so content edits never touch layout code.
 */

export const publicContactEmail = "delphin@delphinassociates.com";

export const company = {
  name: "Delphin Associates",
  tagline: "We Create Comfort.",
  since: 1999,
  address: "No. 261A, 6th Main Road, LIC Nagar, Madipakkam, Chennai - 600 091",
  phones: [
    { label: "+91 98412 43345", href: "tel:+919841243345" },
    { label: "+91 99403 06399", href: "tel:+919940306399" },
  ],
  emails: ["delphinassociates@gmail.com", publicContactEmail, "nanchilassociates@gmail.com"],
  hours: "Mon - Sat, 9:00 AM - 6:00 PM",
  loginUrl: "https://delphinassociates-app.vercel.app/",
  socials: {
    instagram: "https://www.instagram.com/delphinassociatesofficial/",
    x: "https://x.com/delphin75358",
    linkedin: "https://www.linkedin.com/company/delphin-associates-official/",
    threads: "https://www.threads.com/@delphinassociatesofficial",
  },
  banks: [
    { bank: "State Bank of India", account: "10054049937", branch: "Saidapet Branch" },
    { bank: "ICICI Bank", account: "410205000559", branch: "Guindy Branch" },
    { bank: "ICICI Bank", account: "155405500318", branch: "Adambakkam Branch" },
  ],
  associates: ["Kannimar Consultants, Chennai", "DAR & Associates, Chennai"],
};

export const navItems = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Projects", href: "/projects" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
];

export const stats = [
  { value: 25, suffix: "+", label: "Years of building" },
  { value: 100, suffix: "+", label: "Projects delivered" },
  { value: 50, suffix: "+", label: "Happy clients" },
  { value: 6, suffix: "", label: "Sectors served" },
];

export const sectors = [
  "Residential",
  "Industrial",
  "Commercial",
  "Institutional",
  "Church Buildings",
  "Consultancy",
  "Turnkey Projects",
  "Infrastructure",
];

export const services = [
  {
    slug: "residential",
    title: "Residential Construction",
    short: "Individual homes, villas and deluxe apartment blocks built to last generations.",
    description:
      "We design and build premium residential buildings, from individual bungalows to deluxe and super deluxe flats. Every home balances economy with quality: durable structures, modern amenities, and a budget we agree on before ground is broken.",
    features: ["Deluxe & super deluxe flats", "Individual bungalows & villas", "Modern amenities & finishes", "Budget-conscious design"],
    image: "/projects/residential-flats.jpg",
  },
  {
    slug: "industrial",
    title: "Industrial & Commercial",
    short: "Factories, warehouses and commercial blocks engineered for heavy daily use.",
    description:
      "Factory buildings, industrial complexes and commercial spaces built to industry standards. We plan for load, workflow and compliance from the first drawing, so the building works as hard as the business inside it.",
    features: ["Factory buildings", "Industrial complexes", "Commercial spaces", "Regulatory compliance"],
    image: "/projects/industrial-mmnagar.jpg",
  },
  {
    slug: "institutional",
    title: "Institutional Buildings",
    short: "Colleges, schools and campuses designed around the people who use them.",
    description:
      "Academic blocks, laboratories and student facilities delivered with the structural rigour institutions demand and the functional layouts that make daily life on campus easier.",
    features: ["Educational institutions", "Academic & lab blocks", "Community centres", "Campus infrastructure"],
    image: "/projects/institutional-peri.jpg",
  },
  {
    slug: "church",
    title: "Church Buildings",
    short: "Sacred spaces built across Tamil Nadu with care for liturgy, light and acoustics.",
    description:
      "We have built churches for congregations across Tamil Nadu. Our teams understand sacred architecture: the proportions of a nave, how light should fall on the altar, and acoustics that carry the choir and the spoken word.",
    features: ["New church construction", "Heritage strengthening", "Bell towers & altars", "Acoustic & AV integration"],
    image: "/projects/church-buildings.jpg",
  },
  {
    slug: "consultancy",
    title: "Building Consultancy",
    short: "Honest technical advice on planning, design, approvals and budgets.",
    description:
      "Planning, structural design and project advisory, including free consultancy support so you can make informed decisions before committing a single rupee.",
    features: ["Project planning & design", "Structural consultancy", "Estimation & budgeting", "Free consultancy support"],
    image: "/upcoming-projects/Proposed-Residential-Adambakkam.jpeg",
  },
  {
    slug: "turnkey",
    title: "Turnkey Projects",
    short: "One team from survey to handover. You get the keys; we handle the rest.",
    description:
      "End-to-end project delivery under a single contract: survey, design, approvals, construction, finishing and post-handover support, all managed by one accountable team.",
    features: ["Single-point responsibility", "Design + build delivery", "Transparent milestone billing", "Post-completion support"],
    image: "/projects/church-madhavaram.jpg",
  },
];

export const strengths = [
  { title: "First-Quality Standards", description: "Tested materials, supervised workmanship, and quality checks at every stage of the build." },
  { title: "Timely Completion", description: "Schedules we commit to in writing, and site teams that are staffed to keep them." },
  { title: "Technically Strong Team", description: "Experienced design and execution engineers across residential, industrial and institutional work." },
  { title: "Free Consultancy", description: "Guidance on planning, approvals and budgets before you sign anything." },
  { title: "Transparent Budgeting", description: "Clear estimates, itemised billing and no hidden costs. You always know where the money goes." },
  { title: "Post-Completion Service", description: "We stay after handover. Our relationship lasts long after the final brick is laid." },
];

export const objectives = [
  {
    title: "Economical, high-quality buildings",
    description:
      "Structures that balance cost with superior quality, ensuring durability and structural excellence within the client's budget.",
  },
  {
    title: "Exceed client expectations",
    description:
      "Precision planning, sound design and quality-driven execution for individuals and organisations alike.",
  },
  {
    title: "Excellence in residential",
    description:
      "Deluxe and super deluxe flats with equal emphasis on economy and quality, delivering real value to home owners.",
  },
];

export const process = [
  { step: "01", title: "Survey & Planning", description: "Site survey, soil assessment and a clear brief. We set out the plot and agree the budget before anything is drawn." },
  { step: "02", title: "Foundation", description: "Excavation, footings and plinth beams engineered to the soil report: the part you never see, built most carefully." },
  { step: "03", title: "Structure", description: "RCC columns, beams and slabs rise floor by floor under the supervision of our site engineers." },
  { step: "04", title: "Masonry & Services", description: "Walls, electrical, plumbing and drainage, laid out to drawing and checked before they are closed in." },
  { step: "05", title: "Finishes", description: "Plastering, flooring, glazing and facade work, with the detail and finish your building deserves." },
  { step: "06", title: "Handover & Support", description: "Snag-free handover, documentation and post-completion support that does not end with the keys." },
];

export const management = [
  {
    name: "Mr. Delphin P. Stanley",
    role: "Founder & Managing Director",
    qualifications: "DCE, B.Tech",
    bio: "Founded Delphin Associates in 1999 with a vision to provide quality construction services. Leads the organisation with over 25 years of experience in civil construction.",
  },
  {
    name: "Mr. B.S. Sundar Singh",
    role: "Management Team Leader",
    qualifications: "DCE, B.Tech",
    bio: "Ensures transparency in financial systems and timely project completion, managing operations with a focus on client satisfaction and organisational efficiency.",
  },
  {
    name: "Mr. P.T. Gopi",
    role: "Management Team Leader",
    qualifications: "DCE, B.Tech",
    bio: "Coordinates project planning, site teams and client communication, keeping every build on schedule, within budget and true to Delphin's quality standards.",
  },
];

export const technical = [
  {
    name: "Mr. S.M. Darwin Rholland",
    role: "Technical Division Leader",
    qualifications: "B.Tech",
    bio: "Leads the technical division with a focus on precision planning, design innovation and quality-driven execution.",
  },
  { name: "Mr. A.K.Mohan", role: "Civil Engineer", qualifications: "DCE · 20 yrs", bio: "Project planning and execution." },
  { name: "Mr. Janarthanan S.", role: "Civil Engineer", qualifications: "DCE · 10 yrs", bio: "Structural design and quality control." },
  { name: "Mr. John Griffin C.", role: "Civil Engineer", qualifications: "DCE Civil · 6 yrs", bio: "Residential and commercial projects." },
  { name: "Mr. Glenn Grifton C.", role: "Civil Engineer", qualifications: "BE Civil · 4 yrs", bio: "Contributing to modern construction solutions." },
];

export const testimonials = [
  {
    name: "CSI Madras Diocese",
    role: "Church Buildings - across Tamil Nadu",
    quote:
      "Delphin Associates has built several of our church buildings across Tamil Nadu. Their understanding of sacred architecture, transparent budgeting, and timely completion has made them our trusted construction partner.",
  },
  {
    name: "Mr. V. Gajapathi",
    role: "Global Sales Head",
    quote:
      "From planning to handover, the execution was transparent and precise. They delivered exactly what was promised, on schedule, and their support didn't stop after the keys were handed over.",
  },
  {
    name: "Mr. A. Jeyashekar",
    role: "Director, Measurecon Instruments Pvt Ltd",
    quote:
      "We entrusted Delphin Associates with our commercial building at Tambaram. Their technical strength and clear communication at every stage gave us complete confidence in the build.",
  },
];

export const upcomingProjects = [
  {
    status: "Ongoing" as const,
    title: "Individual Bungalow",
    category: "Residential",
    location: "Madipakkam, Chennai",
    detail: "4,000 sq.ft individual bungalow, currently under construction.",
    image: "/upcoming-projects/Proposed-Residential-Madipakkam.jpeg",
  },
  {
    status: "Proposed" as const,
    title: "Residential Development",
    category: "Residential",
    location: "Adambakkam, Chennai",
    detail: "Proposed residential project in the design and planning stage.",
    image: "/upcoming-projects/Proposed-Residential-Adambakkam.jpeg",
  },
  {
    status: "Proposed" as const,
    title: "Commercial Building",
    category: "Commercial",
    location: "Tambaram, Chennai",
    detail: "Proposed commercial building for Measurecon Instruments.",
    image: "/upcoming-projects/Proposed-Commercial-Building-Measurecon-Instruments-Tambaram.jpeg",
  },
];

export const faqs = [
  {
    question: "What exactly does Delphin Associates build?",
    answer:
      "We handle a bit of everything from family homes and commercial complexes to industrial warehouses and churches. If it's a civil project in Tamil Nadu, we've likely built something similar since our start in 1999.",
  },
  {
    question: "Where are you based and how far do you travel?",
    answer:
      "Our main office is in Madipakkam, Chennai. While we're most active across the Chennai metropolitan area, we frequently take on projects throughout Tamil Nadu for clients who value our quality and transparency.",
  },
  {
    question: "How much experience does your team actually have?",
    answer:
      "We've been in the industry for over 25 years. Founded in 1999 by Mr. Delphin P. Stanley, we've grown into a seasoned team of engineers who understand the local landscape and construction challenges in Chennai.",
  },
  {
    question: "Do you take on smaller residential projects?",
    answer:
      "Absolutely. Whether it's a private home or a large-scale industrial facility, we bring the same level of focus. Every project is someone's dream project, so we don't differentiate based on scale - only on quality.",
  },
  {
    question: "How can I get an honest estimate for my project?",
    answer:
      "The best way is to reach out. Give us a call or send a WhatsApp message. We'll have a brief chat about what you're looking for, and our consultants will provide a detailed, transparent quote without hidden costs.",
  },
  {
    question: "What happens after the building is finished?",
    answer:
      "We don't just hand over the keys and disappear. We take pride in our post-completion support, making sure everything is exactly as it should be. Our relationship with clients usually lasts long after the final brick is laid.",
  },
];
