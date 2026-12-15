/**
 * Masterclasses and live sessions. Dates and sign-up links are set here by the team.
 * A session with no registrationUrl shows "Date to be announced" instead of a button,
 * so nothing on the page leads nowhere. EverPitch links go in registrationUrl once known.
 */
export interface Masterclass {
  id: string;
  title: string;
  blurb: string;
  featured?: boolean;
  /** ISO date, or null when not scheduled yet. */
  date: string | null;
  /** Where she signs up (for example the EverPitch page). Null until the team adds it. */
  registrationUrl: string | null;
  /** Course to start meanwhile. */
  relatedCourse?: string;
}

export const MASTERCLASSES: Masterclass[] = [
  {
    id: "stress-to-confidence",
    title: "From Financial Stress to Financial Confidence",
    blurb: "A calm, practical session on taking back control of your money, one small step at a time.",
    featured: true,
    date: null,
    registrationUrl: null,
  },
  {
    id: "first-digital-product",
    title: "Create your first digital product",
    blurb: "From a real problem to a simple product you can be proud of, with time for questions.",
    date: null,
    registrationUrl: null,
    relatedCourse: "digital-products",
  },
  {
    id: "price-with-confidence",
    title: "Price your work with confidence",
    blurb: "How to set prices that cover your costs and your time, and how to talk about them.",
    date: null,
    registrationUrl: null,
    relatedCourse: "freelance-writing",
  },
  {
    id: "content-that-sells",
    title: "Content that builds trust",
    blurb: "Simple posts and videos that help people know, like and trust what you offer.",
    date: null,
    registrationUrl: null,
    relatedCourse: "social-media-management",
  },
  {
    id: "launch-week",
    title: "Plan your launch week",
    blurb: "A step-by-step plan for the week you open your doors, so nothing is left to chance.",
    date: null,
    registrationUrl: null,
    relatedCourse: "digital-store",
  },
  {
    id: "money-for-your-business",
    title: "Keep business money separate",
    blurb: "Simple habits for tracking business spending, setting money aside and staying organised.",
    date: null,
    registrationUrl: null,
    relatedCourse: "local-services",
  },
];
