import { explore, pansy, quiz, text } from "./template";
import type { RawLesson } from "./types";

/**
 * Path A, long-term investing. It also uses "how-the-stock-market-works" and "stocks-and-etfs" from the beginner path.
 * Every figure in these lessons is either a plain definition or worked out live from what she sets. Nothing promises a return.
 */
export const INVESTING_LESSONS: RawLesson[] = [
  {
    slug: "what-is-investing",
    moduleId: "path-investing",
    title: "What is investing?",
    subtitle: "Putting money to work for the long run.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Open the investment growth simulator under Tools and try a monthly amount you could manage.",
    practiceHref: "/tools/calculators/investment-growth",
    blocks: [
      pansy("Welcome to the investing path. We'll go slowly, one idea at a time, and nothing here asks you to open an account or spend a cent."),
      text(
        "Investing means buying something you expect to grow in value or pay you an income over time. Common investments are shares in companies, bonds, funds that hold many of these, and property.\n\nYou're giving up the certainty of cash today for the chance of more later. That chance is never a promise: investments can fall, and some lose money for years.",
      ),
      text(
        "Three things shape every investment: how much it might grow (return), how much it can swing or fall along the way (risk), and how long you can leave it alone (your time horizon).\n\nMoney you'll need in the next year or two usually belongs in savings, not investments, because a fall right before you need it can't wait to recover.",
      ),
      quiz("What is the main difference between investing and keeping cash?", ["Investing is guaranteed to grow", "Investing takes on risk for the chance of growth", "Cash always loses money"], 1, "Right. You accept ups and downs for the chance of growth, and growth is never guaranteed."),
      quiz("You'll need this money for rent in six months. Where does it usually belong?", ["Invested in shares", "In savings", "In a single stock you like"], 1, "Yes. Short-term money needs to be there when you need it, so savings usually fits better."),
    ],
  },
  {
    slug: "saving-vs-investing",
    moduleId: "path-investing",
    title: "Saving versus investing",
    subtitle: "Two jobs for your money, and when each fits.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Use the savings goal tool to split one goal into a savings part and a longer-term part.",
    practiceHref: "/tools/savings-goal",
    blocks: [
      text(
        "Saving keeps money safe and easy to reach, usually in a bank or credit union account that pays some interest. In many countries, deposits are protected by a government scheme up to a limit.\n\nInvesting aims for more growth over many years, but its value moves up and down, and nothing protects you from a fall in the market.",
      ),
      explore(
        "savingVsInvesting",
        "The same monthly amount, two ways",
        "Over long stretches, investing has often grown faster than savings, which is why people use it for goals many years away. The steady rates here are assumptions to show the idea, not what you'll get.",
      ),
      text(
        "Most people need both. A common order is: an emergency fund in savings first, high-interest debt paid down next, then investing for goals that are five or more years away.\n\nPrices also rise over time, which is called inflation. Money sitting in an account paying less than inflation slowly buys less.",
      ),
      quiz("Which goal suits investing better?", ["An emergency fund", "A deposit you need next month", "Retirement in 25 years"], 2, "Right. A long time horizon gives investments time to recover from falls."),
      quiz("What does inflation do to cash over time?", ["Makes it buy more", "Makes it buy less", "Nothing at all"], 1, "Exactly. Rising prices mean the same amount of cash buys a little less each year."),
    ],
  },
  {
    slug: "understanding-bonds",
    moduleId: "path-investing",
    title: "Understanding bonds",
    subtitle: "Lending your money, with interest.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Ask Pansy how a government bond differs from a company bond.",
    practiceHref: "/ask-pansy?q=How%20does%20a%20government%20bond%20differ%20from%20a%20company%20bond%3F",
    blocks: [
      text(
        "A bond is a loan. You lend money to a government or a company, and in return it usually pays you interest, called the coupon, and promises to repay the original amount on a set date, called maturity.\n\nBonds are often steadier than shares, which is why many portfolios hold both.",
      ),
      text(
        "Bonds still carry risk. The borrower might fail to pay, which is called default. Bond prices also move the opposite way to interest rates: when rates rise, existing bonds paying the old lower rate become less attractive, so their prices fall.\n\nGovernment bonds from stable countries usually carry less default risk than bonds from companies, and they usually pay less interest because of it.",
      ),
      quiz("What are you doing when you buy a bond?", ["Buying part of a company", "Lending money in return for interest", "Opening a savings account"], 1, "Right. A bond is a loan, and the interest is your payment for lending."),
      quiz("Interest rates rise. What usually happens to the price of bonds you already hold?", ["It rises", "It falls", "It never changes"], 1, "Yes. New bonds now pay more, so older ones paying less are worth less to buyers."),
      quiz("Why do riskier borrowers usually pay higher interest?", ["To make up for the bigger chance they won't repay", "Because the law requires it", "They don't"], 0, "Exactly. Lenders want more interest for taking on more risk of not being repaid."),
    ],
  },
  {
    slug: "compound-growth",
    moduleId: "path-investing",
    title: "Compound growth",
    subtitle: "Growth on your growth.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Open the compound growth calculator under Tools and try your own monthly amount.",
    practiceHref: "/tools/calculators/compound-growth",
    blocks: [
      pansy("This is the idea that makes time your best friend. Play with the sliders and watch what changes the most."),
      text(
        "Compound growth means your returns start earning returns of their own. If $100 grows 6% in a year, you have $106. The next year's growth is worked out on $106, not $100.\n\nEach year the base is a little bigger, so over long stretches the growth part can end up larger than what you put in.",
      ),
      explore(
        "compound",
        "Watch the growth build",
        "Try moving the years slider before you touch the amount. Time usually changes the result more than you'd expect. Real growth arrives unevenly, with bad years mixed in, so treat this as the shape of the idea.",
      ),
      quiz("What makes compound growth different from simple growth?", ["Growth is added once at the end", "Returns start earning returns of their own", "It only works in savings accounts"], 1, "Right. Each year's growth is worked out on a bigger total."),
      quiz("Two people invest the same monthly amount at the same assumed rate. Who usually ends with more?", ["The one who started ten years earlier", "The one who started later", "They always end the same"], 0, "Yes. Extra years give compounding more time to work."),
    ],
  },
  {
    slug: "diversification",
    moduleId: "path-investing",
    title: "Diversification",
    subtitle: "Not every egg in one basket.",
    minutes: 4,
    kind: "concept",
    practiceHint: "In Markets, compare how SPY moved over a year with a single stock such as TSLA.",
    practiceHref: "/markets",
    blocks: [
      text(
        "Diversification means spreading your money across many investments, so one bad result can't sink everything. You can spread across companies, industries, countries and types of investment such as shares and bonds.\n\nAn index fund or ETF is one simple way to do it, because a single purchase holds many companies.",
      ),
      explore(
        "diversify",
        "One company falls. What happens to you?",
        "Move from one company to ten and watch the same fall shrink. Diversification lowers the damage from any single company, but when the whole market falls, most investments fall together.",
      ),
      quiz("You own 10 companies in equal amounts and one falls 50%. Roughly how much does your portfolio fall from that?", ["50%", "5%", "0%"], 1, "Right. That company was a tenth of your money, so the hit is about a tenth of 50%."),
      quiz("What can diversification not protect you from?", ["One company failing", "The whole market falling at once", "One industry having a bad year"], 1, "Exactly. Spreading out helps with single companies, not with a broad market fall."),
    ],
  },
  {
    slug: "market-risk",
    moduleId: "path-investing",
    title: "Understanding market risk",
    subtitle: "Why prices swing, and how investors live with it.",
    minutes: 5,
    kind: "concept",
    practiceHint: "In Markets, open SPY on the longest chart and find the biggest fall.",
    practiceHref: "/markets",
    blocks: [
      text(
        "Market risk is the chance that investments fall because the whole market falls, not because of anything one company did. Recessions, interest rate changes, wars and pandemics can all move most prices at once.\n\nFalls are a normal part of investing. In early 2020 the S&P 500 fell about a third in around a month, and between 2007 and 2009 it lost more than half its value before recovering over the following years.",
      ),
      text(
        "Volatility is how much and how fast prices swing. Shares usually swing more than bonds, and single companies usually swing more than broad funds.\n\nInvestors manage market risk by matching investments to their time horizon, keeping an emergency fund so they never have to sell in a fall, spreading their money out and deciding ahead of time not to panic-sell. Past recoveries don't guarantee future ones.",
      ),
      pansy("If a fall would keep you up at night, that's useful information. It may mean a steadier mix suits you better, and that's a perfectly good choice."),
      quiz("What is market risk?", ["The risk one company fails", "The risk most investments fall together", "The risk your bank closes"], 1, "Right. It's the risk that comes from the market as a whole."),
      quiz("Why does an emergency fund help an investor?", ["It earns more than shares", "She won't need to sell investments during a fall", "It stops the market falling"], 1, "Exactly. Having cash set aside means a fall doesn't force you to sell at a low price."),
    ],
  },
  {
    slug: "investment-fees",
    moduleId: "path-investing",
    title: "Investment fees and expenses",
    subtitle: "Small percentages, big differences.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Ask Pansy how to find the expense ratio of a fund you're curious about.",
    practiceHref: "/ask-pansy?q=What%20is%20an%20expense%20ratio%20and%20how%20do%20I%20find%20one%3F",
    blocks: [
      text(
        "Investing usually costs something. A fund's yearly charge is called its expense ratio, shown as a percentage of what you hold. You might also pay trading commissions, account fees, or a fee to an adviser.\n\nFees come out whether your investments rise or fall, and they compound against you in the same way growth compounds for you.",
      ),
      explore(
        "fees",
        "What a yearly fee costs over time",
        "Slide the fee from 0.10% to 1% and watch the gap grow over thirty years. Lower fees don't make an investment good on their own, but you always keep more of whatever it earns.",
      ),
      quiz("What is an expense ratio?", ["A one-time fee to open an account", "A fund's yearly charge, as a percentage of what you hold", "The tax on your gains"], 1, "Right. It's taken every year, so it adds up over time."),
      quiz("Two funds hold the same companies. One charges 1% a year and the other 0.1%. What happens over many years?", ["They end the same", "The cheaper fund usually leaves you with more", "The dearer fund always earns more"], 1, "Yes. Same holdings, lower cost, so more of the return stays with you."),
    ],
  },
  {
    slug: "long-term-investing",
    moduleId: "path-investing",
    title: "Long-term investing principles",
    subtitle: "Simple habits that tend to hold up.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Try the investment growth simulator under Tools with a steady monthly amount.",
    practiceHref: "/tools/calculators/investment-growth",
    blocks: [
      text(
        "Many long-term investors follow a few simple habits. They invest regularly, often the same amount each month, which is called dollar-cost averaging. It means buying more when prices are low and less when they're high, without trying to guess the right moment.\n\nThey keep costs low, spread their money out and give it years to work.",
      ),
      text(
        "They also rebalance now and then. If shares grow to be a bigger part of the portfolio than planned, they sell a little or add to bonds to get back to their chosen mix.\n\nAnd they avoid reacting to every headline. Trying to jump in and out of the market often means missing some of the best days, which tend to arrive close to the worst ones.",
      ),
      quiz("What is dollar-cost averaging?", ["Investing the same amount at regular times", "Buying only when prices fall", "Selling when the news is bad"], 0, "Right. You invest steadily and stop trying to time the market."),
      quiz("Shares have grown from 60% of your portfolio to 75%. What does rebalancing mean here?", ["Buying more shares", "Moving back toward 60% shares", "Selling everything"], 1, "Yes. Rebalancing brings the mix back to the one you chose."),
    ],
  },
  {
    slug: "retirement-basics",
    moduleId: "path-investing",
    title: "Retirement planning fundamentals",
    subtitle: "Starting early, and the accounts that help.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Try the retirement projection under Tools with a monthly amount you could manage.",
    practiceHref: "/tools/calculators/retirement",
    blocks: [
      pansy("Retirement can feel far away. That distance is exactly what makes starting small, and early, so powerful."),
      text(
        "Retirement planning means building enough savings and investments to live on when you stop working. Many countries offer accounts with tax benefits for this, such as workplace pensions or plans like a 401(k) or IRA in the United States. The names and rules differ by country.\n\nSome employers add money when you contribute, often called a match. Turning down a match means turning down part of your pay.",
      ),
      text(
        "Government pensions or social security usually cover only part of what people need. A common starting point is to save a set percentage of every paycheck and raise it when your income rises.\n\nRetirement money is usually invested for decades, so it often holds more shares when retirement is far away and moves toward steadier investments as it gets closer. A licensed adviser in your country can help with your own plan.",
      ),
      quiz("Your employer adds money when you contribute to the workplace plan. What is that called?", ["A fee", "A match", "A dividend"], 1, "Right. It's extra money toward your retirement, which is why many people contribute at least enough to get it."),
      quiz("Why do many retirement plans hold more shares when retirement is decades away?", ["Shares never fall", "There's time to recover from falls", "Bonds aren't allowed"], 1, "Exactly. A long horizon gives time to ride out the swings."),
    ],
  },
  {
    slug: "simulated-portfolios",
    moduleId: "path-investing",
    title: "Simulated portfolios",
    subtitle: "Practising with pretend money first.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Open Practice, buy a pretend holding of an ETF such as SPY and check on it once a week.",
    blocks: [
      text(
        "A simulated portfolio uses pretend money on real prices. It lets you practise choosing what to buy, watching how it moves and sticking to your plan, without risking anything.\n\nPractice in She Blooms Wealth is always simulated, using pretend money on real US stocks and ETFs. It never needs a brokerage account, a deposit or a real trade.",
      ),
      text(
        "Simulated results are not real results. There's no real money on the line, so it's easier to stay calm, and results over a few weeks say very little about how an investment will do over years.\n\nUse it to build habits: write down why you chose each holding, check in on a schedule and notice how you feel when prices fall.",
      ),
      quiz("What do good simulated results prove?", ["You'll make the same returns with real money", "Very little about future real returns, though they help you practise", "That the market will keep rising"], 1, "Right. Practice builds habits and understanding. It can't predict real returns."),
      quiz("Does Practice in She Blooms Wealth need a deposit?", ["Yes, a small one", "No, it's always pretend money", "Only for ETFs"], 1, "Exactly. It's pretend money from start to finish."),
    ],
  },
];

/** Gaps in Path B, trading. The rest of the path comes from the beginner, active and chart lessons. */
export const TRADING_LESSONS: RawLesson[] = [
  {
    slug: "trading-vs-investing",
    moduleId: "path-trading",
    title: "Trading versus investing",
    subtitle: "Different time frames, different risks.",
    minutes: 5,
    kind: "concept",
    practiceHint: "In Practice, place one pretend trade with a stop and a target written down first.",
    blocks: [
      text(
        "Investors usually buy and hold for years, relying on businesses and economies to grow. Traders buy and sell over much shorter periods, from minutes to weeks, aiming to profit from price moves.\n\nTrading needs more time, more decisions and stricter rules. Each trade can carry fees, spreads and, depending on where you live, taxes, and these add up quickly when you trade often.",
      ),
      text(
        "Trading is harder than it looks. Studies of day traders have found that most lose money over time, and only a small share earn consistent profits.\n\nThat's why this path focuses on risk first, and why every trade here is practice with pretend money. You can learn the skills without putting real money at risk.",
      ),
      pansy("There's no right answer between the two. Many people invest for the long run and treat trading as a skill to learn slowly, if at all."),
      quiz("What usually separates trading from investing?", ["Trading holds for years", "Trading holds for shorter periods and needs more decisions", "Investing never involves risk"], 1, "Right. Shorter holding periods mean more decisions, more costs and more chances to get it wrong."),
      quiz("What have studies of day traders generally found?", ["Most earn steady profits", "Most lose money over time", "Everyone breaks even"], 1, "Yes. That's why learning risk management, and practising first, matters so much."),
    ],
  },
  {
    slug: "paper-trading",
    moduleId: "path-trading",
    title: "Paper trading",
    subtitle: "Practising trades with pretend money.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Open Practice and place three pretend trades, each with an entry, a stop and a target written down first.",
    blocks: [
      text(
        "Paper trading means placing pretend trades on real or example price charts, with no real money. You follow the same steps as a real trade: choose the setup, mark your entry, stop and target, size the position and write down why.\n\nIt's where you find out whether you can follow your own plan.",
      ),
      explore(
        "riskPerTrade",
        "Size a practice trade from your risk",
        "Before every practice trade, decide what you'd lose if the stop is hit, then let that number set the size. Try widening the stop and watch the share count drop.",
      ),
      text(
        "Paper trading has limits. Pretend fills can be kinder than real ones, and it's much easier to stay calm when nothing is at stake. Treat good paper results as practice, not proof.\n\nA useful habit is to paper trade the same setup many times and journal each one before you judge it.",
      ),
      quiz("Your practice account is $2,000 and you risk 1% on a trade. What's the most you plan to lose?", ["$2", "$20", "$200"], 1, "Right. 1% of $2,000 is $20, and your size comes from that."),
      quiz("Why can paper results look better than real trading?", ["Pretend fills can be kinder and emotions are calmer", "Real markets are fake", "They can't look better"], 0, "Exactly. Real money brings real slippage and real nerves."),
    ],
  },
  {
    slug: "reviewing-practice-results",
    moduleId: "path-trading",
    title: "Reviewing simulated performance",
    subtitle: "Learning from your practice journal.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Open your journal and review your last ten practice trades with the questions from this lesson.",
    practiceHref: "/journal",
    blocks: [
      text(
        "Reviewing your practice trades turns them into lessons. Look at more than the result. Did you follow your plan? Did you size from your risk? Did you skip setups that didn't meet your rules?\n\nA losing trade that followed the plan can be a good trade. A winning trade that broke the plan is a habit to watch.",
      ),
      text(
        "A few numbers help once you have enough trades, often twenty or more. Win rate is the share of trades that made money. Average win and average loss compare the size of each. Together they show whether your wins are big enough to cover your losses.\n\nWith only a handful of trades, these numbers can swing a lot by chance, so be patient before drawing conclusions.",
      ),
      quiz("Which practice trade deserves the most attention in your review?", ["A planned loss that followed your rules", "A win that broke your rules", "Neither matters"], 1, "Right. Breaking the plan and getting lucky can build a habit that hurts later."),
      quiz("You win 4 practice trades out of 10. What else do you need to know?", ["Nothing, 40% is bad", "How big the average win is compared with the average loss", "The weather that day"], 1, "Exactly. A lower win rate can still work if wins are much bigger than losses, and a high one can still lose."),
    ],
  },
];
