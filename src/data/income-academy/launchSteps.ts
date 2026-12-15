/** The steps in the business launch planner, grouped into stages. Ids are saved, so never rename them. */
export const LAUNCH_STAGES: { id: string; title: string; steps: { id: string; text: string; href?: string }[] }[] = [
  {
    id: "idea",
    title: "Choose your idea",
    steps: [
      { id: "pathway", text: "Pick one pathway to focus on for the next 90 days", href: "/income-academy/finder" },
      { id: "buyer", text: "Write one sentence on who you help and the problem you solve" },
      { id: "evidence", text: "Find at least five places where people ask about that problem" },
      { id: "talk", text: "Talk to three people who have the problem" },
    ],
  },
  {
    id: "numbers",
    title: "Check the numbers",
    steps: [
      { id: "startup", text: "List your startup costs", href: "/tools/calculators/startup-cost" },
      { id: "price", text: "Set a price that covers your costs and your time", href: "/tools/calculators/pricing" },
      { id: "budget", text: "Decide the most you'll spend before your first sale" },
      { id: "hours", text: "Block the weekly hours you can really give it" },
    ],
  },
  {
    id: "build",
    title: "Build the first version",
    steps: [
      { id: "mvp", text: "Make the smallest version that solves the problem" },
      { id: "feedback", text: "Get honest feedback from two or three people" },
      { id: "improve", text: "Fix the top issue they found" },
    ],
  },
  {
    id: "setup",
    title: "Set up to sell",
    steps: [
      { id: "where", text: "Choose where you'll sell or take bookings" },
      { id: "page", text: "Write your sales page or service description" },
      { id: "policies", text: "Write a simple refund and contact policy" },
      { id: "testbuy", text: "Test the checkout or booking yourself" },
      { id: "records", text: "Start tracking business money separately", href: "/tools/business-expenses" },
    ],
  },
  {
    id: "launch",
    title: "Launch",
    steps: [
      { id: "content", text: "Plan two weeks of posts", href: "/tools/content-calendar" },
      { id: "tell", text: "Tell people you know, personally and without pressure" },
      { id: "open", text: "Open for sales" },
      { id: "review", text: "After two weeks, note what worked and plan the next step" },
    ],
  },
];
