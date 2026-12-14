/** Money challenges she ticks off on her phone. Amounts are optional and in her own currency. */

export type ChallengeKind = "spend7" | "save7" | "save30" | "nospend" | "smallchange" | "emergency" | "custom";
export type Every = "day" | "week";

export interface ChallengeTick {
  /** yyyy-mm-dd it was ticked. */
  day: string;
  /** What she put aside, if she wants to record it. */
  amount: number | null;
}

export interface FinChallenge {
  id: string;
  kind: ChallengeKind;
  title: string;
  /** How many ticks finish it. */
  length: number;
  every: Every;
  /** yyyy-mm-dd it was started. */
  started: string;
  ticks: ChallengeTick[];
  /** yyyy-mm-dd it was finished, once every tick is in. */
  finished: string | null;
}

export interface ChallengeTemplate {
  kind: ChallengeKind;
  title: string;
  blurb: string;
  length: number;
  every: Every;
  /** True when ticks can record an amount put aside. */
  saves: boolean;
  tick: string;
}

export const CHALLENGE_TEMPLATES: Record<ChallengeKind, ChallengeTemplate> = {
  spend7: {
    kind: "spend7",
    title: "Seven-day spending check",
    blurb: "Write down everything you spend for seven days. No judging, just noticing.",
    length: 7,
    every: "day",
    saves: false,
    tick: "I wrote down today's spending",
  },
  save7: {
    kind: "save7",
    title: "Seven-day savings",
    blurb: "Put something aside every day for a week. Any amount counts.",
    length: 7,
    every: "day",
    saves: true,
    tick: "I put something aside today",
  },
  save30: {
    kind: "save30",
    title: "Thirty-day savings",
    blurb: "A small amount each day for 30 days. Miss a day? Just pick it up again.",
    length: 30,
    every: "day",
    saves: true,
    tick: "I put something aside today",
  },
  nospend: {
    kind: "nospend",
    title: "No-spend weekend",
    blurb: "Spend nothing beyond the essentials on Saturday and Sunday.",
    length: 2,
    every: "day",
    saves: false,
    tick: "Today was a no-spend day",
  },
  smallchange: {
    kind: "smallchange",
    title: "Small-change challenge",
    blurb: "Each day for two weeks, put your loose change or a rounded-up amount aside.",
    length: 14,
    every: "day",
    saves: true,
    tick: "I put my change aside today",
  },
  emergency: {
    kind: "emergency",
    title: "Emergency fund challenge",
    blurb: "Add to your safety cushion once a week for eight weeks.",
    length: 8,
    every: "week",
    saves: true,
    tick: "I added to my emergency fund this week",
  },
  custom: {
    kind: "custom",
    title: "My own challenge",
    blurb: "Name it, pick how many days or weeks, and tick it off as you go.",
    length: 10,
    every: "day",
    saves: true,
    tick: "I did it today",
  },
};

export const CHALLENGE_ORDER: ChallengeKind[] = ["spend7", "save7", "nospend", "smallchange", "save30", "emergency", "custom"];

export const MAX_CHALLENGE_LENGTH = 366;
export const MAX_ACTIVE = 5;

export function isFinished(c: FinChallenge): boolean {
  return Array.isArray(c.ticks) && c.ticks.length >= c.length;
}

/** Monday of the week a day falls in, so weekly challenges allow one tick per week. */
export function weekStart(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const back = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - back);
  return date.toISOString().slice(0, 10);
}

/** Whether she has already ticked it in this period (today, or this week for a weekly challenge). */
export function tickedThisPeriod(c: FinChallenge, today: string): boolean {
  if (c.every === "week") return c.ticks.some((t) => weekStart(t.day) === weekStart(today));
  return c.ticks.some((t) => t.day === today);
}

export function startChallenge(
  input: { kind: ChallengeKind; title?: string; length?: number; every?: Every },
  today: string,
  id: string,
): FinChallenge | { error: string } {
  const t = CHALLENGE_TEMPLATES[input.kind];
  if (!t) return { error: "Pick a challenge." };
  const title = (input.kind === "custom" ? (input.title ?? "").trim() : t.title).slice(0, 60);
  if (!title) return { error: "Give your challenge a name." };
  const length = input.kind === "custom" ? Number(input.length) : t.length;
  if (!Number.isInteger(length) || length < 2 || length > MAX_CHALLENGE_LENGTH) return { error: "Choose between 2 and 366." };
  const every: Every = input.kind === "custom" ? (input.every === "week" ? "week" : "day") : t.every;
  return { id, kind: input.kind, title, length, every, started: today, ticks: [], finished: null };
}

/** Adds today's tick. One per day, or one per week for a weekly challenge, and none once it's finished. */
export function tick(c: FinChallenge, today: string, amount: number | null): FinChallenge {
  if (isFinished(c) || tickedThisPeriod(c, today)) return c;
  const clean = amount !== null && Number.isFinite(amount) && amount > 0 && amount <= 1e9 ? Math.round(amount * 100) / 100 : null;
  const ticks = [...c.ticks, { day: today, amount: clean }];
  return { ...c, ticks, finished: ticks.length >= c.length ? today : null };
}

/** Takes back today's tick if she pressed it by mistake. Earlier days stay. */
export function untick(c: FinChallenge, today: string): FinChallenge {
  const ticks = c.ticks.filter((t) => (c.every === "week" ? weekStart(t.day) !== weekStart(today) : t.day !== today));
  if (ticks.length === c.ticks.length) return c;
  return { ...c, ticks, finished: ticks.length >= c.length ? c.finished : null };
}

export function setAside(c: FinChallenge): number {
  return Math.round(c.ticks.reduce((s, t) => s + (t.amount ?? 0), 0) * 100) / 100;
}

/** Drops anything malformed from a saved list. */
export function normalizeChallenges(raw: unknown): FinChallenge[] {
  if (!Array.isArray(raw)) return [];
  const day = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  return raw
    .filter((c): c is FinChallenge => !!c && typeof c === "object" && typeof c.id === "string" && CHALLENGE_TEMPLATES[c.kind as ChallengeKind] !== undefined)
    .map((c) => {
      const ticks = Array.isArray(c.ticks)
        ? c.ticks.filter((t) => t && day(t.day)).map((t) => ({ day: t.day, amount: typeof t.amount === "number" && t.amount > 0 ? t.amount : null }))
        : [];
      const length = Number.isInteger(c.length) && c.length >= 2 && c.length <= MAX_CHALLENGE_LENGTH ? c.length : CHALLENGE_TEMPLATES[c.kind].length;
      return {
        id: c.id,
        kind: c.kind,
        title: typeof c.title === "string" && c.title.trim() ? c.title.slice(0, 60) : CHALLENGE_TEMPLATES[c.kind].title,
        length,
        every: c.every === "week" ? "week" : "day",
        started: day(c.started) ? c.started : (ticks[0]?.day ?? "1970-01-01"),
        ticks: ticks.slice(0, length),
        finished: ticks.length >= length ? (day(c.finished) ? c.finished : ticks[length - 1].day) : null,
      } as FinChallenge;
    });
}
