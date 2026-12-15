/** Builds a month of posting days from simple choices. Pure, so it can be tested. */
export interface CalendarPlan {
  month: string; // "2026-12"
  days: number[]; // weekdays to post, 0 = Sunday
  pillars: string[];
}

export interface CalendarSlot {
  date: string; // "2026-12-03"
  pillar: string;
}

export function buildCalendar(plan: CalendarPlan): CalendarSlot[] {
  const m = /^(\d{4})-(\d{2})$/.exec(plan.month);
  if (!m || plan.days.length === 0) return [];
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const pillars = plan.pillars.map((p) => p.trim()).filter(Boolean);
  const daysIn = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const out: CalendarSlot[] = [];
  for (let d = 1; d <= daysIn; d++) {
    const date = new Date(Date.UTC(year, month, d));
    if (!plan.days.includes(date.getUTCDay())) continue;
    out.push({ date: date.toISOString().slice(0, 10), pillar: pillars.length ? pillars[out.length % pillars.length] : "Post" });
  }
  return out;
}
