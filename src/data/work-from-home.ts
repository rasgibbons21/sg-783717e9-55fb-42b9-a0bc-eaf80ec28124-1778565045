import { FileDown, GraduationCap, Headphones, Headset, Megaphone, Palette, PenLine, Video, type LucideIcon } from "lucide-react";

/** One work-from-home tutorial, shown as a block on Home and on /work-from-home. */
export interface WorkFromHomeTutorial {
  slug: string;
  title: string;
  /** One line on the block. */
  blurb: string;
  icon: LucideIcon;
  minutes: number;
  /** What you need before you start. */
  needs: string[];
  /** The steps, in order. Each is one action. */
  steps: { title: string; body: string }[];
  /** Mistakes and scams to avoid. */
  watchOut: string[];
}

export const WORK_FROM_HOME: WorkFromHomeTutorial[] = [
  {
    slug: "freelance-writing",
    title: "Freelance writing",
    blurb: "Write blog posts, product pages and emails for businesses.",
    icon: PenLine,
    minutes: 6,
    needs: ["A laptop or tablet", "Clear written English", "A free Google Docs account"],
    steps: [
      { title: "Pick one kind of writing", body: "Choose one thing to offer first, such as blog posts for small businesses or product descriptions for online shops. One clear offer is easier to sell than \"I write anything\"." },
      { title: "Write three samples", body: "Write three short pieces in that style, about 300 to 600 words each. Put them in Google Docs and set sharing to \"anyone with the link can view\"." },
      { title: "Make a simple profile", body: "Create a profile on a freelance marketplace such as Upwork or Fiverr. Say who you help, what you deliver and how fast, and link your samples." },
      { title: "Apply small and often", body: "Send short, specific replies to a few jobs every day. Mention the client's business by name and say what you would write for them." },
      { title: "Ask for a review", body: "After each finished job, ask the client for a review. Reviews are what get you the next, better-paying job." },
    ],
    watchOut: [
      "Never pay a fee to be given writing work.",
      "Keep payments inside the platform until you trust a client.",
      "Don't hand in AI text as your own if the client asked for original writing.",
    ],
  },
  {
    slug: "virtual-assistant",
    title: "Virtual assistant",
    blurb: "Handle email, calendars and admin for busy business owners.",
    icon: Headset,
    minutes: 6,
    needs: ["A laptop and steady internet", "Good organisation", "Comfort with email and spreadsheets"],
    steps: [
      { title: "List what you can do today", body: "Write down tasks you already know: inbox sorting, booking appointments, data entry, answering customer messages, simple spreadsheets." },
      { title: "Choose a type of client", body: "Pick a group you understand, such as hair salons, real estate agents or online coaches. You'll learn their tools faster and speak their language." },
      { title: "Set up your offer", body: "Turn your list into two or three packages, for example \"10 hours a month of inbox and calendar help\". Packages are easier to say yes to than hourly guesses." },
      { title: "Find your first client", body: "Tell people you know, post in local business groups and apply on freelance marketplaces. A first client you know personally is often the fastest start." },
      { title: "Use a simple system", body: "Track every task in a free tool such as Trello or a shared spreadsheet, and send a short weekly update. Clients keep assistants who make their week easier." },
    ],
    watchOut: [
      "Never share your own bank logins, and ask clients to share access through password tools, not in chat.",
      "Be wary of \"assistant\" jobs that ask you to receive or forward money. That is a common scam.",
    ],
  },
  {
    slug: "sell-printables",
    title: "Sell printables",
    blurb: "Design planners, worksheets and templates once, sell them many times.",
    icon: FileDown,
    minutes: 7,
    needs: ["A free Canva account", "An idea people search for", "A shop on a platform such as Etsy or Payhip"],
    steps: [
      { title: "Find a real need", body: "Look for problems people search for, such as budget planners, kids' reading charts or meal planners. Check what already sells and what reviews complain about." },
      { title: "Make one good product", body: "Design it in Canva at the right print size (US Letter or A4). Make it clean, easy to read and genuinely useful." },
      { title: "Export as PDF", body: "Download it as a print-ready PDF. Open it and print a test page yourself to catch mistakes." },
      { title: "Create clear listing photos", body: "Show the product in use, show every page, and say exactly what the buyer gets and that it's a digital file." },
      { title: "List it and add more", body: "Publish the listing with plain, searchable words in the title. Then build a small set of related products, since shops with a range sell better than single listings." },
    ],
    watchOut: [
      "Only use fonts and graphics your licence lets you sell.",
      "Don't copy another seller's design. It can get your shop closed.",
      "Platforms charge listing and sale fees, so check them before you set prices.",
    ],
  },
  {
    slug: "social-media-manager",
    title: "Social media manager",
    blurb: "Plan and post content for local businesses that have no time.",
    icon: Megaphone,
    minutes: 6,
    needs: ["A smartphone", "A free Canva account", "Basic knowledge of Instagram, Facebook or TikTok"],
    steps: [
      { title: "Practise on one account", body: "Run a page for yourself or a friend for two weeks. Post consistently and note which posts got the most views and comments." },
      { title: "Pick local businesses", body: "Restaurants, salons, gyms and shops often have weak pages. Make a list of ten near you." },
      { title: "Offer a free audit", body: "Send each one three specific ideas to improve their page. A useful free tip opens more doors than a sales pitch." },
      { title: "Sell a monthly package", body: "Offer a set number of posts per week, a monthly content plan and a short results report." },
      { title: "Schedule your posts", body: "Use the free scheduling tools inside Meta Business Suite or similar, so your clients' posts go out on time without you being online all day." },
    ],
    watchOut: [
      "Get written permission before you post for a business.",
      "Never promise a set number of followers or sales.",
    ],
  },
  {
    slug: "online-tutoring",
    title: "Online tutoring",
    blurb: "Teach a school subject, a language or a skill over video calls.",
    icon: GraduationCap,
    minutes: 5,
    needs: ["A laptop with a camera and microphone", "A subject you know well", "A quiet space"],
    steps: [
      { title: "Choose what you teach", body: "Pick one subject and level, such as primary school maths, conversational English or exam prep." },
      { title: "Check the requirements", body: "Tutoring sites such as Preply or Cambly list what they need from tutors, such as an ID, a short video or a teaching certificate. Read them before you sign up." },
      { title: "Record a short intro video", body: "Keep it to one or two minutes, smile, speak clearly and say who you help and how." },
      { title: "Plan a simple first lesson", body: "Prepare a 30-minute lesson you can reuse: a quick check of what the student knows, one clear skill, and homework." },
      { title: "Keep students coming back", body: "Send a short note after each lesson with what they learned and what's next. Regular students are steadier income than one-off sessions." },
    ],
    watchOut: [
      "Follow child-safety rules if you teach children, and keep lessons on the platform.",
      "Check that the site pays to your country before you spend time on a profile.",
    ],
  },
  {
    slug: "ugc-creator",
    title: "UGC video creator",
    blurb: "Film short, honest product videos that brands use in their ads.",
    icon: Video,
    minutes: 6,
    needs: ["A smartphone with a good camera", "Natural light", "A free video editor"],
    steps: [
      { title: "Learn what UGC is", body: "User-generated content is a short, natural video of a real person using a product. Brands use it in ads because it feels like a friend's recommendation." },
      { title: "Make three sample videos", body: "Film products you already own. Open with a strong first line in the first three seconds, show the product in use and end with a clear reason to try it." },
      { title: "Build a simple portfolio", body: "Put your samples on one free page, such as a Canva website or a Google Drive folder, with your rates and contact details." },
      { title: "Pitch brands", body: "Message small brands you like by email or through creator platforms. Say what video you'd make and link your samples." },
      { title: "Agree terms in writing", body: "Before filming, agree the number of videos, the price, revisions and how long the brand can use your video in ads." },
    ],
    watchOut: [
      "Only say true things about a product. Never fake results.",
      "Follow ad disclosure rules where you post.",
    ],
  },
  {
    slug: "remote-customer-support",
    title: "Remote customer support",
    blurb: "Answer customer chats, emails or calls for companies from home.",
    icon: Headphones,
    minutes: 5,
    needs: ["A computer and reliable internet", "A headset for calls", "Patience and clear writing"],
    steps: [
      { title: "Search for real remote roles", body: "Look on company career pages and well-known job boards for \"remote customer support\" or \"chat support\", filtered to your country." },
      { title: "Tailor your CV", body: "Lead with any experience serving people: retail, call centres, church admin, running a small business. Show you stay calm and solve problems." },
      { title: "Prepare for a typing test", body: "Many roles test typing speed and written replies. Practise on free typing sites and write short, polite sample answers." },
      { title: "Set up your space", body: "Check your internet speed and find a quiet spot. Some companies ask for a wired connection or a specific speed." },
      { title: "Interview like it's in person", body: "Test your camera and microphone beforehand, dress neatly and have examples ready of times you helped an upset customer." },
    ],
    watchOut: [
      "Real employers don't ask you to pay for training or equipment up front.",
      "Be careful with \"jobs\" that send you a cheque to buy equipment. That's a known scam.",
    ],
  },
  {
    slug: "canva-design",
    title: "Design with Canva",
    blurb: "Make logos, flyers and social posts for small businesses.",
    icon: Palette,
    minutes: 5,
    needs: ["A free Canva account", "An eye for clean layouts", "A phone or computer"],
    steps: [
      { title: "Learn the basics", body: "Practise spacing, one or two fonts per design and a limited colour palette. Recreate designs you like to train your eye." },
      { title: "Make a portfolio of six pieces", body: "Design a flyer, a menu, three social posts and a business card for made-up businesses. Variety shows what you can do." },
      { title: "Offer a starter pack", body: "Sell a bundle such as \"logo, five social posts and a flyer\" to new businesses that need everything at once." },
      { title: "Find clients", body: "Share your work in local business groups and on freelance marketplaces. Ask happy clients to refer a friend." },
      { title: "Hand over files properly", body: "Send print-ready PDFs and web-sized PNGs, and share an editable Canva link if the client paid for it." },
    ],
    watchOut: [
      "Check Canva's licence rules before using its templates or elements in a logo you sell.",
      "Agree the number of revisions before you start.",
    ],
  },
];

export function getWorkFromHomeTutorial(slug: string): WorkFromHomeTutorial | undefined {
  return WORK_FROM_HOME.find((tutorial) => tutorial.slug === slug);
}
