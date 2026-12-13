import { pansy, text } from "./template";
import type { BaseBlock, RawLesson } from "./types";

const quiz = (q: string, options: string[], correct: number, explanation: string): BaseBlock => ({ type: "quiz", q, options, correct, explanation });

/** Beginner path lessons. The path also uses "reading-a-stock-chart" and "support-and-resistance" from the chart course. */
export const BEGINNER_LESSONS: RawLesson[] = [
  {
    slug: "how-the-stock-market-works",
    moduleId: "path-beginner",
    title: "How the stock market works",
    subtitle: "What a share is, and why its price moves.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Open Markets and look at how the S&P 500 moved today.",
    blocks: [
      pansy("Let's start at the very beginning. By the end of this lesson you'll know what you're actually buying when you buy a stock."),
      text(
        "A share is a small piece of ownership in a company. When a company lists on a stock exchange, such as the New York Stock Exchange or Nasdaq, its shares can be bought and sold by the public.\n\nThe price moves because buyers and sellers keep meeting. When more people want to buy than sell at the current price, the price rises until enough sellers appear. When more want to sell, it falls.",
      ),
      text(
        "News, earnings, interest rates and the mood of the whole market all change how many people want to buy or sell. That's why the same share can rise one day and fall the next, even when nothing about the company has changed.\n\nYou don't buy shares from the company itself. You buy them from other investors, through a broker.",
      ),
      quiz("What do you own when you buy one share?", ["A loan to the company", "A small piece of ownership in the company", "A promise of a fixed return"], 1, "Right. A share is part ownership, so its value can rise or fall, and nothing about it is guaranteed."),
      quiz("Why does a share's price rise?", ["The company sets a new price each morning", "More people want to buy than sell at the current price", "The exchange raises it at the end of the day"], 1, "Exactly. Price is where buyers and sellers agree, and it moves when one side is keener than the other."),
    ],
  },
  {
    slug: "stocks-and-etfs",
    moduleId: "path-beginner",
    title: "Stocks and ETFs",
    subtitle: "One company, or a whole basket at once.",
    minutes: 4,
    kind: "concept",
    practiceHint: "In Markets, compare how SPY moved with a single stock like AAPL.",
    blocks: [
      text(
        "A stock is a share in one company. An ETF, or exchange-traded fund, holds a basket of many investments and trades on an exchange just like a stock.\n\nSPY, for example, is an ETF that tracks the S&P 500, a group of 500 large US companies. Buying one share of SPY gives you a small slice of all of them.",
      ),
      text(
        "Because an ETF spreads your money across many holdings, one company having a bad day usually moves it less. That's called diversification. It lowers the risk from any single company, but it doesn't remove market risk: when the whole market falls, the ETF falls too.\n\nETFs charge a yearly fee called an expense ratio. You'll find it on the fund provider's page.",
      ),
      quiz("What is an ETF?", ["A single company's share", "A fund holding a basket of investments that trades like a stock", "A savings account at a broker"], 1, "That's it. One ETF share gives you a slice of everything the fund holds."),
      quiz("Does owning an ETF protect you when the whole market falls?", ["Yes, ETFs can't lose value", "No, it spreads company risk but still moves with the market", "Only on weekends"], 1, "Right. Diversification softens the hit from one company, not from the whole market."),
    ],
  },
  {
    slug: "market-and-limit-orders",
    moduleId: "path-beginner",
    title: "Market orders and limit orders",
    subtitle: "Choosing between speed and price.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Plan a practice trade and decide whether you'd use a market or a limit order.",
    blocks: [
      text(
        "A market order buys or sells straight away at the best price available. It almost always fills, but you don't control the exact price. In a fast or thinly traded stock, that price can be worse than the one you saw.\n\nA limit order sets the price you're willing to accept: no higher when buying, no lower when selling. You control the price, but the order may never fill if the market doesn't reach it.",
      ),
      text(
        "A stop order becomes a market order once price reaches your stop level. Traders use it to limit losses. In a fast move, or when a stock opens with a gap, it can fill well past your stop.\n\nThe gap between the highest buying price (the bid) and the lowest selling price (the ask) is called the spread. Market orders pay that spread.",
      ),
      quiz("You must buy at $20.00 or less. Which order fits?", ["Market order", "Limit order at $20.00", "Stop order at $20.00"], 1, "Yes. A limit order won't pay more than your price, though it may not fill."),
      quiz("Can a stop order fill past your stop price?", ["No, never", "Yes, in fast markets or gaps", "Only for ETFs"], 1, "Right. Once triggered it becomes a market order, so the fill can be worse than the stop."),
    ],
  },
  {
    slug: "risk-management-basics",
    moduleId: "path-beginner",
    title: "Risk management basics",
    subtitle: "Deciding what you can lose before you win.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Use the trade planner with 1% risk and see how many shares that allows.",
    blocks: [
      pansy("This is the lesson that keeps traders in the game. Most of the skill is in protecting your money."),
      text(
        "Before every trade, decide where you'd be proven wrong and put your stop there. Then decide how much of your account you'll risk if that stop is hit. Many traders keep it to about 1% or 2% of their account on any one trade.\n\nWith a $1,000 account and 1% risk, you'd lose about $10 if the stop is hit. Your position size comes from that number, not from how sure you feel.",
      ),
      text(
        "Risk to reward compares what you stand to lose with what you aim to make. Risking $10 to aim for $30 is 3 to 1. A good ratio means you can be wrong more often than you're right and still come out ahead over many trades, though nothing guarantees it.\n\nNever add to a losing trade to 'average down' without a plan, and never move your stop further away once you're in.",
      ),
      quiz("Your account is $2,000 and you risk 1%. How much would you lose if the stop is hit?", ["$2", "$20", "$200"], 1, "Correct. 1% of $2,000 is $20, and your position size is worked out from that."),
      quiz("What should decide your position size?", ["How confident you feel", "Your stop distance and the amount you've chosen to risk", "The size of your last win"], 1, "Exactly. Size comes from the risk you allow and where your stop sits."),
      quiz("Price is nearing your stop. What's the disciplined move?", ["Move the stop further away", "Leave it where your plan put it", "Double the position"], 1, "Yes. Moving a stop further away turns a small planned loss into a bigger unplanned one."),
    ],
  },
];

/** Active trading path. It also uses "breakout-and-retest" and "position-sizing-and-skipping". */
export const ACTIVE_LESSONS: RawLesson[] = [
  {
    slug: "momentum-trading",
    moduleId: "path-active",
    title: "Momentum trading",
    subtitle: "Why some stocks keep moving, and when they stop.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Open the scanner's momentum screen and read why each stock appears.",
    blocks: [
      text(
        "Momentum traders look for stocks already moving strongly, often on news, and try to join the move rather than predict a turn. Common things they look for are a big percentage gain, much higher volume than usual, and a clear reason such as earnings or a company announcement.\n\nMany momentum traders focus on the first hour after the market opens, when volume is highest.",
      ),
      text(
        "Momentum fades as fast as it builds. Lower-priced stocks can move 20% in minutes in either direction, and spreads can be wide. That's why a tight plan matters more here than anywhere: a defined entry, a stop under a clear level, and a size small enough to survive a sudden drop.\n\nChasing a stock that has already run far from any level is one of the most common ways to lose money with this style.",
      ),
      quiz("Which of these is a typical momentum sign?", ["Volume far above the stock's usual level", "A stock that hasn't moved in weeks", "A stock with no news"], 0, "Right. Unusual volume shows real interest behind the move."),
      quiz("A stock is up 60% and far above any level. What's the risk of buying now?", ["None, momentum always continues", "You're chasing, with no clear place for a stop", "It can only go up from here"], 1, "Exactly. Without a nearby level, your stop is far away or meaningless, and pullbacks can be sharp."),
    ],
  },
  {
    slug: "vwap",
    moduleId: "path-active",
    title: "VWAP",
    subtitle: "The day's average price, weighted by volume.",
    minutes: 4,
    kind: "concept",
    practiceHint: "On a stock page, add VWAP to the chart and see where price sits.",
    blocks: [
      text(
        "VWAP stands for volume-weighted average price. It's the average price a stock has traded at during the day, with each price counted by how many shares changed hands there. It starts fresh each session.\n\nWhen price holds above VWAP, buyers have been in control on average that day. Below it, sellers have.",
      ),
      text(
        "Day traders often watch for price to pull back to VWAP and hold, as a possible place to join a trend, or for price to lose VWAP as a warning. Large funds also use VWAP to judge whether they bought well.\n\nVWAP is a reference, not a signal by itself. It works best combined with structure and volume.",
      ),
      quiz("What does VWAP measure?", ["The day's highest price", "The day's average price weighted by volume", "Yesterday's closing price"], 1, "That's it. Heavy-volume prices count more in the average."),
      quiz("Price keeps holding above VWAP. What does that suggest?", ["Sellers have been in control", "Buyers have been in control on average today", "The stock will close at its high"], 1, "Right. It's a read on control so far, not a promise of what comes next."),
    ],
  },
  {
    slug: "relative-volume",
    moduleId: "path-active",
    title: "Relative volume",
    subtitle: "Is today busier than usual?",
    minutes: 4,
    kind: "concept",
    practiceHint: "Sort the scanner by relative volume and compare the top results.",
    blocks: [
      text(
        "Relative volume compares today's volume with a stock's normal volume, often its average over the past few weeks. A relative volume of 3 means three times the usual number of shares have traded.\n\nHigh relative volume tells you something is drawing attention to the stock today, such as news, earnings or a sector move.",
      ),
      text(
        "Raw volume alone can mislead. A large company might trade 50 million shares on a quiet day, while a small company trading 5 million could be having its busiest day in a year. Relative volume puts each stock against its own normal.\n\nMoves on high relative volume tend to be more meaningful than moves on thin volume, which can reverse easily.",
      ),
      quiz("A stock usually trades 1 million shares and has traded 4 million today. What's its relative volume?", ["0.25", "4", "40"], 1, "Correct. 4 million divided by its usual 1 million is 4."),
      quiz("Why use relative volume instead of raw volume?", ["It's always a bigger number", "It compares each stock with its own normal", "It predicts tomorrow's price"], 1, "Exactly. It shows when a stock is unusually busy for that stock."),
    ],
  },
  {
    slug: "trading-psychology",
    moduleId: "path-active",
    title: "Trading psychology",
    subtitle: "Fear, greed and the rules that protect you from both.",
    minutes: 5,
    kind: "concept",
    practiceHint: "After your next practice trade, log how you felt in the journal.",
    blocks: [
      pansy("Every trader feels this. The difference is having rules that act for you when feelings run high."),
      text(
        "Revenge trading is jumping straight back in after a loss to win it back. It usually means bigger size and a weaker setup. FOMO, the fear of missing out, pushes you into stocks that have already moved too far.\n\nBoth feel urgent in the moment, and both come from emotion rather than your plan.",
      ),
      text(
        "Simple rules help. Stop for the day after two losses in a row. Wait at least 30 minutes after a loss before another trade. Only take setups you've written down. Your journal's weekly report shows how often you break these, which is often more useful than your profit number.",
      ),
      quiz("You've just taken a loss and want to win it back right away. What is that?", ["Good discipline", "Revenge trading", "Risk management"], 1, "Right. Pausing breaks the cycle before it costs more."),
      quiz("Which rule helps most against revenge trading?", ["Double your size after a loss", "Stop for the day after two losses in a row", "Trade more often"], 1, "Yes. A hard stop rule decides for you when emotions are running high."),
    ],
  },
];

/** Options path. All new lessons. */
export const OPTIONS_LESSONS: RawLesson[] = [
  {
    slug: "calls-and-puts",
    moduleId: "path-options",
    title: "Calls and puts",
    subtitle: "The two kinds of option, in plain words.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Open the Options payoff tool and try a long call.",
    blocks: [
      pansy("Options can sound complicated, so we'll take them one small step at a time."),
      text(
        "An option is a contract that gives the buyer the right, but not the obligation, to buy or sell a stock at a set price, called the strike, before a set date, called the expiration.\n\nA call gives the right to buy. Call buyers usually expect the stock to rise. A put gives the right to sell. Put buyers usually expect it to fall, or want protection.",
      ),
      text(
        "The price paid for an option is the premium. For standard US stock options, one contract covers 100 shares, so a premium quoted at $2.00 costs $200 per contract.\n\nThe seller of an option collects that premium and takes on the obligation: to sell the shares for a call, or to buy them for a put, if the buyer exercises.",
      ),
      quiz("What does a call option give its buyer?", ["The right to sell at the strike", "The right to buy at the strike", "An obligation to buy at the strike"], 1, "Right. A call is the right to buy, and the buyer can choose not to use it."),
      quiz("An option's premium is quoted at $1.50. What does one standard contract cost?", ["$1.50", "$15", "$150"], 2, "Correct. One contract covers 100 shares, so $1.50 times 100 is $150."),
    ],
  },
  {
    slug: "option-expiration",
    moduleId: "path-options",
    title: "Expiration and moneyness",
    subtitle: "In, at or out of the money, and what happens on the last day.",
    minutes: 4,
    kind: "concept",
    practiceHint: "In the Options payoff tool, see how the result changes as the stock price moves past the strike.",
    blocks: [
      text(
        "A call is in the money when the stock is above the strike, and out of the money when it's below. A put is the reverse. At the money means the stock is at or very near the strike.\n\nAn option's value at expiration is only its intrinsic value: how far in the money it is. An out-of-the-money option expires worthless.",
      ),
      text(
        "Before expiration, an option is also worth some time value, the chance it could still move into the money. Time value shrinks as expiration nears.\n\nMost US stock options can be exercised at any time before they expire. That means a seller can be assigned early, especially near the ex-dividend date for calls.",
      ),
      quiz("A stock is at $50. Is a $45 call in the money?", ["Yes", "No", "Only at expiration"], 0, "Yes. The right to buy at $45 is worth something when the stock is at $50."),
      quiz("What is an out-of-the-money option worth at expiration?", ["Its full premium", "Nothing", "Half its premium"], 1, "Right. With no intrinsic value and no time left, it expires worthless."),
    ],
  },
  {
    slug: "options-greeks",
    moduleId: "path-options",
    title: "The Greeks",
    subtitle: "Delta, gamma, theta and vega, without the maths.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Look up the Greeks for a contract on your broker's options chain and read each one.",
    blocks: [
      text(
        "The Greeks describe how an option's price tends to change.\n\nDelta: roughly how much the option's price moves when the stock moves $1. A call with a delta of 0.50 tends to gain about $0.50 per share when the stock rises $1.\n\nGamma: how fast delta itself changes as the stock moves. It's highest near the strike and close to expiration.",
      ),
      text(
        "Theta: how much value the option tends to lose each day from time passing. It's usually negative for buyers.\n\nVega: how much the option's price tends to change when implied volatility moves by one percentage point.\n\nThe Greeks come from pricing models and change constantly. Use the figures your broker shows, not ones you guess.",
      ),
      quiz("Which Greek describes daily time decay?", ["Delta", "Theta", "Vega"], 1, "Correct. Theta measures the value lost as each day passes."),
      quiz("A call has a delta of 0.40 and the stock rises $1. Roughly how much does the option gain per share?", ["$0.04", "$0.40", "$4.00"], 1, "Right. About $0.40 per share, or about $40 per contract, before other effects."),
    ],
  },
  {
    slug: "implied-volatility",
    moduleId: "path-options",
    title: "Implied volatility",
    subtitle: "Why options get expensive before big news.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Compare a contract's implied volatility before and after an earnings date on your broker.",
    blocks: [
      text(
        "Implied volatility, or IV, is the market's estimate of how much a stock may move, worked out from option prices. Higher IV means bigger expected moves and more expensive options.\n\nIV often rises before events like earnings, then drops sharply once the news is out. That drop is called a volatility crush.",
      ),
      text(
        "A volatility crush can shrink an option's price even when the stock moves the way you expected. Buyers who pay high IV need a move bigger than the market already priced in.\n\nSellers collect more premium when IV is high, but they also take on more risk of a large move.",
      ),
      quiz("What usually happens to IV right after earnings are announced?", ["It often drops sharply", "It always doubles", "It stays exactly the same"], 0, "Right. The uncertainty is gone, so IV often falls fast."),
      quiz("You bought a call before earnings and the stock rose slightly. Why might the call still lose value?", ["Calls always lose after earnings", "The drop in IV can outweigh a small move", "The strike changed"], 1, "Exactly. A volatility crush can cancel out a small move in your favour."),
    ],
  },
  {
    slug: "covered-calls",
    moduleId: "path-options",
    title: "Covered calls",
    subtitle: "Earning premium on shares you already own.",
    minutes: 4,
    kind: "concept",
    practiceHint: "In the Options payoff tool, choose Covered call and see where profit stops growing.",
    blocks: [
      text(
        "A covered call means owning 100 shares and selling one call against them. You collect the premium straight away.\n\nIf the stock stays below the strike, the call expires and you keep the premium and the shares. If it rises above the strike, your shares can be called away at the strike price.",
      ),
      text(
        "The trade-off: your upside is capped at the strike plus the premium. If the stock jumps far above the strike, you miss that extra gain.\n\nThe premium cushions a small drop, but if the stock falls a lot you still carry nearly all the loss of owning the shares.",
      ),
      quiz("What do you need to sell a covered call?", ["100 shares of the stock for each call", "Nothing at all", "A put option"], 0, "Right. The shares 'cover' the obligation to sell them."),
      quiz("What's the main downside of a covered call?", ["Unlimited loss", "Your gain above the strike is given up", "You pay a premium"], 1, "Correct. You trade away upside above the strike for the premium."),
    ],
  },
  {
    slug: "option-spreads",
    moduleId: "path-options",
    title: "Debit and credit spreads",
    subtitle: "Two options together, with the risk capped on both sides.",
    minutes: 5,
    kind: "concept",
    practiceHint: "Try a bull call spread and a bull put spread in the Options payoff tool and compare them.",
    blocks: [
      text(
        "A spread buys one option and sells another of the same type and expiration at a different strike.\n\nA debit spread costs money to open. A bull call spread, for example, buys a lower-strike call and sells a higher-strike call. Your most you can lose is what you paid, and your gain is capped at the gap between strikes minus that cost.",
      ),
      text(
        "A credit spread pays you to open. A bull put spread sells a higher-strike put and buys a lower-strike put. You keep the credit if the stock stays above the higher strike. Your most you can lose is the gap between strikes minus the credit.\n\nSpreads limit both risk and reward, and every option leg adds fees.",
      ),
      quiz("Which spread pays you a credit when you open it?", ["Bull call spread", "Bull put spread", "Long call"], 1, "Right. Selling the higher-priced put brings in more than the lower one costs."),
      quiz("A bull call spread uses $100 and $105 strikes and costs $2.00. What's the most it can make per share?", ["$2.00", "$3.00", "$5.00"], 1, "Correct. The $5 gap minus the $2 cost is $3 per share, or $300 per contract."),
    ],
  },
  {
    slug: "options-risk",
    moduleId: "path-options",
    title: "Options risk",
    subtitle: "What can go wrong, and how to size for it.",
    minutes: 4,
    kind: "concept",
    practiceHint: "Before your next options plan, write down your maximum loss from the payoff tool.",
    blocks: [
      pansy("Options can lose value fast, so this lesson is worth reading twice."),
      text(
        "When you buy an option, you can lose the entire premium, and many short-dated options do expire worthless. Time decay works against you every day, and faster near expiration.\n\nWhen you sell an option without owning the shares or a protective option, your possible loss can be very large. A short call with no cover has no upper limit on loss.",
      ),
      text(
        "Option prices can have wide bid-ask spreads, which cost you on the way in and out. Brokers also need you approved for each level of options trading before you can place certain trades.\n\nSize options trades by the most you could lose, not by how cheap a contract looks.",
      ),
      quiz("What's the most a buyer of a call can lose?", ["Nothing", "The premium paid", "An unlimited amount"], 1, "Right. A buyer's loss is limited to what they paid, but losing all of it is common."),
      quiz("Which position has unlimited possible loss?", ["Buying a put", "Selling a call without owning the shares", "A bull call spread"], 1, "Correct. With no cover, a rising stock can make the loss keep growing."),
    ],
  },
];
