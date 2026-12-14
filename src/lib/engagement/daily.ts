/** Today's tip, affirmation and quiz question. Each day picks the same items for everyone, so nothing is random. */

export const DAILY_TIPS = [
  "Pay yourself first: move a small amount to savings on payday, before the spending starts.",
  "Give every bill a home on your calendar. A due date you can see is a late fee you avoid.",
  "If your pay goes up and down, plan your month on your lowest recent month.",
  "A 24-hour pause before any non-essential buy is one of the simplest ways to spend less.",
  "Small regular amounts add up. Saving a little every week builds the habit, and the habit matters most.",
  "Check your subscriptions once a month. Cancel the ones you've stopped using.",
  "An emergency fund is for surprises, not for things you can plan, like Christmas or school fees.",
  "When you pay off one debt, roll its payment into the next one. That's how a payoff plan speeds up.",
  "Interest works both ways: it grows your savings and it grows your debts.",
  "Name your savings pots. Money with a clear job is easier to leave alone.",
  "Investing comes with risk. Build a small safety cushion first so you never have to sell in a hurry.",
  "Writing down what you spend for a few days shows you more than any app can.",
  "Fees matter. A small yearly fee on an investment can add up to a lot over many years.",
  "Your net worth is what you own minus what you owe. Watching it change is more useful than one number.",
  "A budget is a plan, not a punishment. Leave room for something you enjoy.",
  "Before taking a loan, look at the total you'll pay back, not just the monthly payment.",
  "Round-ups count. Putting aside the change from each purchase grows quietly.",
  "Talk to someone you trust about one money goal. Saying it out loud helps you keep it.",
];

export const AFFIRMATIONS = [
  "Every small step I take with my money counts.",
  "I can learn this, one piece at a time.",
  "My worth isn't measured by my bank balance.",
  "I'm allowed to start small.",
  "A hard month doesn't undo my progress.",
  "I make money choices with calm, not fear.",
  "I'm building something that lasts.",
  "Asking questions is how I grow.",
  "I deserve a plan that fits my real life.",
  "I'm proud of how far I've come.",
  "I can be patient with myself and with my money.",
  "Today is a good day to take one small step.",
];

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export const QUIZ_BANK: QuizQuestion[] = [
  {
    q: "What is an emergency fund for?",
    options: ["Holidays and gifts", "Unexpected costs like a repair or lost income", "Buying shares"],
    answer: 1,
    why: "It's a cushion for surprises, so a broken fridge or a slow month doesn't turn into debt.",
  },
  {
    q: "With the debt avalanche method, which debt do you pay extra on first?",
    options: ["The smallest balance", "The highest interest rate", "The newest debt"],
    answer: 1,
    why: "Paying the highest rate first usually means paying the least interest overall.",
  },
  {
    q: "What is net worth?",
    options: ["Your yearly income", "What you own minus what you owe", "Your savings balance"],
    answer: 1,
    why: "It's the whole picture: everything you own, take away everything you owe.",
  },
  {
    q: "What does compound growth mean?",
    options: ["Earning on your earnings over time", "A fixed bank fee", "A type of loan"],
    answer: 0,
    why: "Growth is added to your balance, and later growth is worked out on the bigger amount.",
  },
  {
    q: "What does inflation do to money kept as cash over time?",
    options: ["Makes it buy more", "Makes it buy less", "Nothing at all"],
    answer: 1,
    why: "When prices rise, the same amount of cash buys a little less each year.",
  },
  {
    q: "Which is usually a fixed expense?",
    options: ["Rent", "Eating out", "Clothes shopping"],
    answer: 0,
    why: "Fixed costs stay about the same each month. Flexible ones change with your choices.",
  },
  {
    q: "What is diversification?",
    options: ["Putting all your money in one share", "Spreading money across different investments", "Only using savings accounts"],
    answer: 1,
    why: "Spreading money out means one bad result has less effect on the whole.",
  },
  {
    q: "What is an ETF?",
    options: ["A fund that holds many investments and trades like a share", "A type of credit card", "A savings account"],
    answer: 0,
    why: "One ETF can hold many companies or bonds, which spreads risk in a single purchase.",
  },
  {
    q: "Why does the total interest on a loan matter more than the monthly payment?",
    options: ["It doesn't", "A lower monthly payment over more years can cost much more in total", "Monthly payments include no interest"],
    answer: 1,
    why: "Stretching a loan out lowers each payment but usually raises what you pay back overall.",
  },
  {
    q: "What does 'pay yourself first' mean?",
    options: ["Treat yourself before paying bills", "Move money to savings before you start spending", "Pay off the biggest debt first"],
    answer: 1,
    why: "Saving at the start of the month means it doesn't depend on what's left at the end.",
  },
  {
    q: "In trading, what is a stop-loss for?",
    options: ["Guaranteeing a profit", "Limiting how much a trade can lose", "Paying broker fees"],
    answer: 1,
    why: "It closes a trade at a set price to limit a loss. Prices can still gap past it, so it isn't a guarantee.",
  },
  {
    q: "Which of these is a sign of a money scam?",
    options: ["A promise of guaranteed high returns", "A bank asking you to visit a branch", "A bill with a due date"],
    answer: 0,
    why: "No real investment can guarantee high returns. Promises like that are a warning sign.",
  },
];

/** Day number since 2000-01-01 for a yyyy-mm-dd day, so picks follow the calendar day, not the clock. */
function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 86_400_000);
}

const pick = <T>(items: T[], day: string, offset: number): T => items[(((dayNumber(day) + offset) % items.length) + items.length) % items.length];

export function dailyTip(day: string): string {
  return pick(DAILY_TIPS, day, 0);
}

export function dailyAffirmation(day: string): string {
  return pick(AFFIRMATIONS, day, 5);
}

export function dailyQuestion(day: string): QuizQuestion {
  return pick(QUIZ_BANK, day, 3);
}
