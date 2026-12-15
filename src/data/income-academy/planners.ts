/**
 * The practical planner tools that go with the Income Academy pathways.
 * Each one is a short guided worksheet. Answers save on her device and can be printed.
 * Totals are plain arithmetic on what she types: nothing here estimates demand or income.
 */
export type PlannerField =
  | { id: string; label: string; kind: "text" | "textarea"; placeholder?: string; hint?: string }
  | { id: string; label: string; kind: "number"; prefix?: string; suffix?: string; hint?: string }
  | { id: string; label: string; kind: "list"; rows: number; placeholder?: string; hint?: string };

export interface PlannerSection {
  heading: string;
  fields: PlannerField[];
}

export type PlannerValues = Record<string, string>;

export interface PlannerTotal {
  label: string;
  value: (v: PlannerValues) => number | null;
  format: "money" | "number" | "hours";
}

export interface PlannerDef {
  id: string;
  title: string;
  course: string;
  intro: string;
  sections: PlannerSection[];
  totals?: PlannerTotal[];
  tip: string;
}

export const num = (v: PlannerValues, id: string): number | null => {
  const raw = v[id];
  if (raw === undefined || raw.trim() === "") return null;
  const n = Number(raw.replace(/[, ]/g, ""));
  return Number.isFinite(n) ? n : null;
};

const both = (a: number | null, b: number | null, f: (a: number, b: number) => number) => (a === null || b === null ? null : f(a, b));

export const PLANNERS: PlannerDef[] = [
  {
    id: "printable-ideas",
    title: "Printable idea planner",
    course: "printables",
    intro: "Turn one everyday problem into a printable set with a clear buyer, pages and price.",
    sections: [
      { heading: "The problem", fields: [
        { id: "buyer", label: "Who is it for?", kind: "text", placeholder: "Busy mums planning school lunches" },
        { id: "problem", label: "What do they struggle with?", kind: "textarea", placeholder: "Forgetting what to buy and repeating the same meals" },
        { id: "evidence", label: "Where have you seen people ask about this?", kind: "textarea", hint: "Groups, comments, friends. Write what you actually saw." },
      ] },
      { heading: "The set", fields: [
        { id: "pages", label: "Pages in the set", kind: "list", rows: 6, placeholder: "Weekly lunch planner" },
        { id: "format", label: "Size and format", kind: "text", placeholder: "US Letter and A4 PDF" },
      ] },
      { heading: "Price and time", fields: [
        { id: "price", label: "Planned price", kind: "number", prefix: "$" },
        { id: "hours", label: "Hours to make it", kind: "number", suffix: "hrs" },
      ] },
    ],
    totals: [{ label: "Sales to cover one hour of your time at $20", value: (v) => both(num(v, "price"), num(v, "hours"), (p, h) => (p > 0 ? Math.ceil((h * 20) / p) : 0)), format: "number" }],
    tip: "Start with a small set of 5 to 8 pages that solves one problem well. You can add a bigger bundle later.",
  },
  {
    id: "template-planner",
    title: "Template planner",
    course: "canva-templates",
    intro: "Plan a template pack that saves a specific person real time.",
    sections: [
      { heading: "Who and why", fields: [
        { id: "buyer", label: "Who uses these templates?", kind: "text", placeholder: "Hair stylists posting on Instagram" },
        { id: "job", label: "What job do the templates do for them?", kind: "textarea" },
      ] },
      { heading: "The pack", fields: [
        { id: "items", label: "Templates in the pack", kind: "list", rows: 8, placeholder: "Price list post" },
        { id: "style", label: "Style notes (fonts, colours, mood)", kind: "textarea" },
        { id: "licence", label: "What buyers may and may not do with them", kind: "textarea", hint: "For example: use for their own business, not resell." },
      ] },
      { heading: "Price", fields: [{ id: "price", label: "Planned price", kind: "number", prefix: "$" }] },
    ],
    tip: "Use only fonts and images you're allowed to include, and check the template tool's own rules for selling designs made with it.",
  },
  {
    id: "book-planner",
    title: "Low-content book planner",
    course: "amazon-kdp",
    intro: "Plan a journal, planner or workbook before you open any design tool.",
    sections: [
      { heading: "The book", fields: [
        { id: "reader", label: "Who is the reader?", kind: "text" },
        { id: "type", label: "Book type", kind: "text", placeholder: "Gratitude journal" },
        { id: "angle", label: "What makes yours different?", kind: "textarea" },
      ] },
      { heading: "Inside", fields: [
        { id: "sections", label: "Interior sections", kind: "list", rows: 6 },
        { id: "pages", label: "Page count", kind: "number", suffix: "pages" },
        { id: "trim", label: "Trim size", kind: "text", placeholder: "6 x 9 in" },
      ] },
      { heading: "Listing", fields: [
        { id: "title", label: "Working title and subtitle", kind: "textarea" },
        { id: "keywords", label: "Keyword ideas", kind: "list", rows: 7 },
        { id: "price", label: "List price", kind: "number", prefix: "$" },
      ] },
    ],
    tip: "Check the platform's current printing cost for your page count and size before you set the price.",
  },
  {
    id: "affiliate-planner",
    title: "Affiliate content planner",
    course: "affiliate-marketing",
    intro: "Match products you trust to the questions your audience asks.",
    sections: [
      { heading: "Your audience", fields: [
        { id: "audience", label: "Who do you help?", kind: "text" },
        { id: "questions", label: "Questions they ask", kind: "list", rows: 5 },
      ] },
      { heading: "Products you'd honestly recommend", fields: [
        { id: "products", label: "Product, why you trust it, program name", kind: "list", rows: 5, hint: "Only list products you've used or researched well." },
      ] },
      { heading: "Content", fields: [
        { id: "content", label: "Content ideas (one per line)", kind: "list", rows: 6, placeholder: "My honest review of…" },
        { id: "disclosure", label: "Your disclosure line", kind: "text", placeholder: "I may earn a commission if you buy through my link, at no extra cost to you." },
      ] },
    ],
    tip: "Always tell people when a link earns you a commission. Trust is what makes recommendations work.",
  },
  {
    id: "service-packages",
    title: "Service package builder",
    course: "virtual-assistance",
    intro: "Turn your skills into clear packages with a price and a scope.",
    sections: [
      { heading: "Starter package", fields: [
        { id: "p1name", label: "Name", kind: "text", placeholder: "Inbox reset" },
        { id: "p1scope", label: "What's included", kind: "list", rows: 4 },
        { id: "p1hours", label: "Hours it takes you", kind: "number", suffix: "hrs" },
        { id: "p1price", label: "Price", kind: "number", prefix: "$" },
      ] },
      { heading: "Monthly package", fields: [
        { id: "p2name", label: "Name", kind: "text", placeholder: "Weekly admin support" },
        { id: "p2scope", label: "What's included each month", kind: "list", rows: 4 },
        { id: "p2hours", label: "Hours a month", kind: "number", suffix: "hrs" },
        { id: "p2price", label: "Monthly price", kind: "number", prefix: "$" },
      ] },
      { heading: "Boundaries", fields: [{ id: "notincluded", label: "What's not included", kind: "list", rows: 3 }] },
    ],
    totals: [
      { label: "Starter package hourly rate", value: (v) => both(num(v, "p1price"), num(v, "p1hours"), (p, h) => (h > 0 ? p / h : 0)), format: "money" },
      { label: "Monthly package hourly rate", value: (v) => both(num(v, "p2price"), num(v, "p2hours"), (p, h) => (h > 0 ? p / h : 0)), format: "money" },
    ],
    tip: "Write down what's not included. It saves awkward conversations later.",
  },
  {
    id: "video-planner",
    title: "Faceless video planner",
    course: "faceless-youtube",
    intro: "Plan a channel and your first batch of videos without showing your face.",
    sections: [
      { heading: "Channel", fields: [
        { id: "topic", label: "Channel topic", kind: "text" },
        { id: "viewer", label: "Who is the viewer and what do they want?", kind: "textarea" },
        { id: "format", label: "Format (voiceover with slides, screen recording, hands only…)", kind: "text" },
      ] },
      { heading: "First 10 videos", fields: [{ id: "videos", label: "Video titles", kind: "list", rows: 10 }] },
      { heading: "Production", fields: [
        { id: "minutes", label: "Typical video length", kind: "number", suffix: "min" },
        { id: "hours", label: "Hours to make one video", kind: "number", suffix: "hrs" },
        { id: "perweek", label: "Videos a week", kind: "number" },
      ] },
    ],
    totals: [{ label: "Hours a week on videos", value: (v) => both(num(v, "hours"), num(v, "perweek"), (h, n) => h * n), format: "hours" }],
    tip: "Use only music, clips and images you have the rights to. Free libraries list their terms.",
  },
  {
    id: "course-outline",
    title: "Course outline builder",
    course: "online-courses",
    intro: "Shape what you know into a course with a clear result.",
    sections: [
      { heading: "The promise", fields: [
        { id: "student", label: "Who is the student?", kind: "text" },
        { id: "before", label: "Where are they before the course?", kind: "textarea" },
        { id: "after", label: "What can they do after it?", kind: "textarea", hint: "A skill or a result they control, not an income promise." },
      ] },
      { heading: "Modules", fields: [{ id: "modules", label: "Modules, in order", kind: "list", rows: 8 }] },
      { heading: "Extras and price", fields: [
        { id: "extras", label: "Worksheets, templates or bonuses", kind: "list", rows: 4 },
        { id: "price", label: "Planned price", kind: "number", prefix: "$" },
      ] },
    ],
    tip: "Run it live for a small group first. Their questions show you what the recorded version needs.",
  },
  {
    id: "ai-service-planner",
    title: "AI service planner",
    course: "ai-business-services",
    intro: "Plan a service where AI tools help you work faster, while you stay responsible for the result.",
    sections: [
      { heading: "The service", fields: [
        { id: "client", label: "Who is the client?", kind: "text", placeholder: "Small bakeries" },
        { id: "task", label: "What task do you take off their plate?", kind: "textarea" },
        { id: "tools", label: "Tools you'll use", kind: "list", rows: 4 },
      ] },
      { heading: "Quality and privacy", fields: [
        { id: "checks", label: "How you check the work before it goes out", kind: "list", rows: 4 },
        { id: "privacy", label: "What client data you will and won't put into AI tools", kind: "textarea" },
      ] },
      { heading: "Price", fields: [
        { id: "hours", label: "Hours per job", kind: "number", suffix: "hrs" },
        { id: "price", label: "Price per job", kind: "number", prefix: "$" },
      ] },
    ],
    totals: [{ label: "Hourly rate", value: (v) => both(num(v, "price"), num(v, "hours"), (p, h) => (h > 0 ? p / h : 0)), format: "money" }],
    tip: "Tell clients you use AI tools and that you review everything yourself. Price for the result, not the minutes.",
  },
  {
    id: "audio-planner",
    title: "Audio product planner",
    course: "audio-products",
    intro: "Plan a meditation, affirmation or audio guide series.",
    sections: [
      { heading: "The listener", fields: [
        { id: "listener", label: "Who is listening, and when?", kind: "textarea", placeholder: "New mums, during night feeds" },
        { id: "need", label: "What do they need to feel or do?", kind: "textarea" },
      ] },
      { heading: "Tracks", fields: [
        { id: "tracks", label: "Track titles", kind: "list", rows: 7 },
        { id: "length", label: "Typical track length", kind: "number", suffix: "min" },
      ] },
      { heading: "Recording", fields: [
        { id: "setup", label: "Where and how you'll record", kind: "textarea" },
        { id: "price", label: "Planned price", kind: "number", prefix: "$" },
      ] },
    ],
    tip: "Record a two-minute test first and listen on cheap earbuds. That's how most people will hear it.",
  },
  {
    id: "store-launch",
    title: "Store launch planner",
    course: "digital-store",
    intro: "Get your digital store ready to open, one checkable step at a time.",
    sections: [
      { heading: "Store basics", fields: [
        { id: "name", label: "Store name", kind: "text" },
        { id: "platform", label: "Platform", kind: "text" },
        { id: "products", label: "Products at launch", kind: "list", rows: 5 },
      ] },
      { heading: "Pages", fields: [
        { id: "pages", label: "Pages to write (about, FAQ, refunds, contact)", kind: "list", rows: 5 },
        { id: "refund", label: "Your refund policy in one sentence", kind: "textarea" },
      ] },
      { heading: "Launch week", fields: [
        { id: "launch", label: "What you'll do each day of launch week", kind: "list", rows: 7 },
        { id: "date", label: "Launch date", kind: "text" },
      ] },
    ],
    tip: "Buy your own product once before launch to check the checkout and the download work.",
  },
  {
    id: "ugc-portfolio",
    title: "UGC portfolio planner",
    course: "ugc-creation",
    intro: "Plan sample videos that show brands what you can do.",
    sections: [
      { heading: "Your niche", fields: [
        { id: "niche", label: "Product categories you'd film", kind: "text", placeholder: "Skincare and home" },
        { id: "style", label: "Your on-camera style", kind: "textarea" },
      ] },
      { heading: "Sample videos", fields: [{ id: "samples", label: "Sample ideas (product you own, hook, format)", kind: "list", rows: 6 }] },
      { heading: "Rates", fields: [
        { id: "rate", label: "Rate per video", kind: "number", prefix: "$" },
        { id: "usage", label: "Extra for paid ad usage rights", kind: "number", prefix: "$" },
      ] },
    ],
    tip: "Use products you bought yourself for samples, and don't use a brand's logo in a way that suggests they hired you.",
  },
  {
    id: "session-planner",
    title: "Tutoring session planner",
    course: "online-tutoring",
    intro: "Plan your subject, your sessions and a fair rate.",
    sections: [
      { heading: "What you teach", fields: [
        { id: "subject", label: "Subject and level", kind: "text" },
        { id: "students", label: "Who are your students?", kind: "textarea" },
      ] },
      { heading: "A first session", fields: [{ id: "plan", label: "Session plan, step by step", kind: "list", rows: 6 }] },
      { heading: "Rate and time", fields: [
        { id: "rate", label: "Price per session", kind: "number", prefix: "$" },
        { id: "prep", label: "Prep minutes per session", kind: "number", suffix: "min" },
        { id: "length", label: "Session length", kind: "number", suffix: "min" },
        { id: "perweek", label: "Sessions a week", kind: "number" },
      ] },
    ],
    totals: [
      { label: "Hours a week including prep", value: (v) => {
        const p = num(v, "prep"), l = num(v, "length"), n = num(v, "perweek");
        return p === null || l === null || n === null ? null : ((p + l) * n) / 60;
      }, format: "hours" },
      { label: "Effective hourly rate", value: (v) => {
        const r = num(v, "rate"), p = num(v, "prep"), l = num(v, "length");
        return r === null || p === null || l === null || p + l === 0 ? null : r / ((p + l) / 60);
      }, format: "money" },
    ],
    tip: "If you tutor children, follow the platform's safeguarding rules and keep parents informed.",
  },
  {
    id: "website-estimator",
    title: "Website project estimator",
    course: "website-services",
    intro: "Estimate the hours in a website project and turn them into a clear quote.",
    sections: [
      { heading: "The client", fields: [
        { id: "client", label: "Client and business", kind: "text" },
        { id: "goal", label: "What should the site help them do?", kind: "textarea" },
      ] },
      { heading: "Hours by stage", fields: [
        { id: "hplan", label: "Planning and content gathering", kind: "number", suffix: "hrs" },
        { id: "hdesign", label: "Design and build", kind: "number", suffix: "hrs" },
        { id: "hcontent", label: "Adding text and images", kind: "number", suffix: "hrs" },
        { id: "htest", label: "Testing and fixes", kind: "number", suffix: "hrs" },
        { id: "hlaunch", label: "Launch and handover", kind: "number", suffix: "hrs" },
      ] },
      { heading: "Rate", fields: [
        { id: "rate", label: "Your hourly rate", kind: "number", prefix: "$" },
        { id: "buffer", label: "Buffer for changes", kind: "number", suffix: "%", hint: "Many freelancers add 10 to 20%." },
      ] },
    ],
    totals: [
      { label: "Total hours", value: (v) => {
        const ids = ["hplan", "hdesign", "hcontent", "htest", "hlaunch"];
        const vals = ids.map((i) => num(v, i));
        return vals.every((x) => x === null) ? null : vals.reduce<number>((a, b) => a + (b ?? 0), 0);
      }, format: "hours" },
      { label: "Quote including buffer", value: (v) => {
        const ids = ["hplan", "hdesign", "hcontent", "htest", "hlaunch"];
        const hours = ids.reduce((a, i) => a + (num(v, i) ?? 0), 0);
        const rate = num(v, "rate");
        if (rate === null || hours === 0) return null;
        return hours * rate * (1 + (num(v, "buffer") ?? 0) / 100);
      }, format: "money" },
    ],
    tip: "Agree in writing how many rounds of changes are included, and what happens after that.",
  },
];

export function getPlanner(id: string): PlannerDef | undefined {
  return PLANNERS.find((p) => p.id === id);
}
