import type { BloomIconName } from "@/config/icons";
import type { Tint } from "@/config/homeBlocks";

export interface AcademyTool {
  id: string;
  title: string;
  blurb: string;
  href: string;
  icon: BloomIconName;
  tint: Tint;
}

/** Business tools shown in the Income Academy hub. Every link opens a working page. */
export const ACADEMY_TOOLS: AcademyTool[] = [
  { id: "lab", title: "Bloom Product Lab", blurb: "Find a real problem and shape it into a product idea.", href: "/lab", icon: "increase-your-income", tint: "pink" },
  { id: "startup-cost", title: "Startup cost calculator", blurb: "Add up what you need before you begin.", href: "/tools/calculators/startup-cost", icon: "plant-the-seed", tint: "mint" },
  { id: "revenue", title: "Revenue calculator", blurb: "See what a price and a number of sales could add up to.", href: "/tools/calculators/product-revenue", icon: "net-worth", tint: "butter" },
  { id: "pricing", title: "Pricing calculator", blurb: "Find a price that covers your costs and your time.", href: "/tools/calculators/pricing", icon: "goals", tint: "lavender" },
  { id: "launch", title: "Business launch planner", blurb: "A checklist from idea to first customer, saved as you go.", href: "/tools/launch-planner", icon: "my-journey", tint: "peach" },
  { id: "content", title: "Content calendar", blurb: "Plan a month of posts in a few minutes.", href: "/tools/content-calendar", icon: "learn", tint: "sky" },
  { id: "expenses", title: "Business expense tracker", blurb: "Log what your side business spends and earns.", href: "/tools/business-expenses", icon: "bill-tracker", tint: "mint" },
];
