/**
 * Starting niches for the Bloom Product Lab. These are areas to explore, not proven markets:
 * there are no demand, volume or competition figures here, because she checks those herself.
 */
export interface Niche {
  id: string;
  title: string;
  who: string;
  examples: string[];
  whereToListen: string[];
}

export const NICHES: Niche[] = [
  { id: "busy-parents", title: "Busy parents", who: "Parents juggling work, school runs and home", examples: ["meal planning", "chore charts", "school routines"], whereToListen: ["Parenting groups", "School parent chats", "Comments on family-life videos"] },
  { id: "small-business", title: "Small business owners", who: "Solo owners running a shop, salon or service", examples: ["client intake forms", "social post templates", "simple bookkeeping"], whereToListen: ["Small business forums", "Local business groups", "Reviews of business apps"] },
  { id: "personal-finance", title: "Personal finance beginners", who: "People starting to budget, save or pay off debt", examples: ["budget trackers", "savings challenges", "debt payoff planners"], whereToListen: ["Money forums", "Questions under budgeting videos", "Friends and family"] },
  { id: "teachers", title: "Teachers and tutors", who: "Classroom teachers, homeschoolers and tutors", examples: ["lesson planners", "worksheets", "reading trackers"], whereToListen: ["Teacher groups", "Homeschool forums", "Education product reviews"] },
  { id: "wellness", title: "Wellness and self-care", who: "People building healthier daily habits", examples: ["habit trackers", "journals", "routine planners"], whereToListen: ["Habit and journaling groups", "Comments on routine videos", "Book reviews"] },
  { id: "students", title: "Students", who: "High school, college and adult learners", examples: ["study planners", "revision guides", "note templates"], whereToListen: ["Study forums", "Student groups", "Questions on study videos"] },
  { id: "job-seekers", title: "Job seekers and career changers", who: "People looking for work or switching careers", examples: ["resume templates", "interview prep guides", "job search trackers"], whereToListen: ["Career forums", "Job search groups", "Questions on career videos"] },
  { id: "home-organising", title: "Home and organising", who: "People wanting a calmer, tidier home", examples: ["cleaning schedules", "declutter checklists", "moving planners"], whereToListen: ["Home organising groups", "Comments on cleaning videos", "Product reviews"] },
  { id: "events", title: "Weddings and events", who: "People planning weddings, parties and celebrations", examples: ["wedding planners", "party checklists", "invitation templates"], whereToListen: ["Wedding forums", "Event planning groups", "Venue reviews"] },
  { id: "creators", title: "Content creators", who: "People growing a page, channel or newsletter", examples: ["content calendars", "caption templates", "brand kits"], whereToListen: ["Creator communities", "Questions under creator tips videos", "Tool reviews"] },
  { id: "faith", title: "Faith and devotion", who: "People wanting structure for prayer and study", examples: ["prayer journals", "study guides", "reading plans"], whereToListen: ["Church groups", "Faith communities online", "Book reviews"] },
  { id: "pets", title: "Pet owners", who: "Dog, cat and other pet owners", examples: ["care trackers", "training guides", "vet record sheets"], whereToListen: ["Pet owner groups", "Training forums", "Pet product reviews"] },
];

export const PRODUCT_FORMATS = [
  { id: "checklist", label: "Checklist", fits: "a clear set of steps people forget" },
  { id: "planner", label: "Planner", fits: "something people need to schedule or organise" },
  { id: "tracker", label: "Tracker", fits: "a habit, number or progress people want to see" },
  { id: "template", label: "Template", fits: "a document or design people make again and again" },
  { id: "guide", label: "Guide", fits: "something people need explained simply" },
  { id: "workbook", label: "Workbook", fits: "a change people work through over time" },
  { id: "mini-course", label: "Mini course", fits: "a skill that's easier to learn by watching" },
  { id: "toolkit", label: "Toolkit", fits: "a bundle of small tools for one job" },
] as const;

export type ProductFormat = (typeof PRODUCT_FORMATS)[number]["id"];
