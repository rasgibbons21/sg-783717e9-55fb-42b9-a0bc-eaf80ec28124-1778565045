import { describe, expect, it } from "vitest";
import { buildCalendar } from "./contentCalendar";

describe("buildCalendar", () => {
  it("lists every chosen weekday in the month and rotates pillars", () => {
    const slots = buildCalendar({ month: "2026-12", days: [1, 3, 5], pillars: ["Tip", "Story", "Offer"] });
    // December 2026 has 5 Mondays? It starts on a Tuesday: Mon 7,14,21,28; Wed 2,9,16,23,30; Fri 4,11,18,25
    expect(slots.length).toBe(13);
    expect(slots[0]).toEqual({ date: "2026-12-02", pillar: "Tip" });
    expect(slots[1].pillar).toBe("Story");
    expect(slots[3].pillar).toBe("Tip");
  });
  it("returns nothing for a bad month or no days", () => {
    expect(buildCalendar({ month: "x", days: [1], pillars: [] })).toEqual([]);
    expect(buildCalendar({ month: "2026-12", days: [], pillars: [] })).toEqual([]);
  });
});
