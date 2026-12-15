import { describe, expect, it } from "vitest";
import { buildScanResult, cleanScanTopic, normalizeUrl, parsePageAge, scanCostCents, scanKey, scoreScan, type FoundPage } from "./webScan";

const now = new Date("2026-12-15T12:00:00Z");
const topic = { problem: "Toddler won't sleep through the night", who: "new moms", niche: "parenting" };
const found: FoundPage[] = [
  { url: "https://www.reddit.com/r/sleeptrain/comments/abc/help/", title: "Help", pageAge: "3 weeks ago" },
  { url: "https://forum.example.org/t/1?utm_source=x", title: "Night waking", pageAge: "March 2, 2026" },
  { url: "https://quora.com/q/2", title: "Why", pageAge: "2019-04-01" },
  { url: "https://shop.example.com/sleep-guide", title: "Sleep guide", pageAge: null },
  { url: "https://www.etsy.com/listing/9", title: "Etsy chart", pageAge: null },
];

describe("web scan", () => {
  it("cleans the topic and refuses a blank one", () => {
    expect(cleanScanTopic({ problem: "  hi " })).toBeNull();
    expect(cleanScanTopic({ problem: "Toddler  sleep", who: 5 })).toEqual({ problem: "Toddler sleep", who: "", niche: "" });
  });

  it("gives the same key for the same topic", () => {
    expect(scanKey(topic)).toBe(scanKey({ ...topic, problem: "toddler WON'T sleep through the night!" }));
  });

  it("normalizes links", () => {
    expect(normalizeUrl("https://www.Forum.example.org/t/1/?utm_source=a#x")).toBe("forum.example.org/t/1");
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
  });

  it("keeps only pages that came back from the search", () => {
    const text = JSON.stringify({
      askers: [
        { url: "https://reddit.com/r/sleeptrain/comments/abc/help", said: "Parents ask how to stop night waking" },
        { url: "https://forum.example.org/t/1", said: "A mom asks for a bedtime routine" },
        { url: "https://made-up.example/thread", said: "Invented page" },
        { url: "https://forum.example.org/t/1", said: "Duplicate" },
        { url: "https://quora.com/q/2", said: "Over 50% of parents struggle" },
      ],
      products: [
        { url: "https://shop.example.com/sleep-guide", name: "Toddler sleep guide" },
        { url: "https://www.etsy.com/listing/9", name: "Sleep chart" },
      ],
      gap: "Nothing for twins",
      summary: "People ask often.",
    });
    const r = buildScanResult(`Here you go: ${text}`, found, topic, 3, now);
    expect(r).not.toBeNull();
    expect(r?.askers.map((a) => a.site)).toEqual(["reddit.com", "forum.example.org"]);
    expect(r?.products.map((p) => p.name)).toEqual(["Toddler sleep guide"]);
    expect(r?.searches).toBe(3);
  });

  it("returns null for a reply that isn't JSON", () => {
    expect(buildScanResult("Sorry, I can't.", found, topic, 1, now)).toBeNull();
  });

  it("reads page dates", () => {
    expect(parsePageAge("3 days ago", now)?.toISOString().slice(0, 10)).toBe("2026-12-12");
    expect(parsePageAge("not a date", now)).toBeNull();
  });

  it("says Insufficient Data with fewer than 2 askers", () => {
    const r = { topic, scannedAt: now.toISOString(), askers: [], products: [], gap: "", summary: "", searches: 2 };
    expect(scoreScan(r, now).status).toBe("insufficient");
  });

  it("scores from the pages found", () => {
    const r = buildScanResult(
      JSON.stringify({
        askers: [
          { url: "https://reddit.com/r/sleeptrain/comments/abc/help", said: "a" },
          { url: "https://forum.example.org/t/1", said: "b" },
          { url: "https://quora.com/q/2", said: "c" },
        ],
        products: [{ url: "https://shop.example.com/sleep-guide", name: "Guide" }],
      }),
      found,
      topic,
      4,
      now,
    );
    if (!r) throw new Error("no result");
    const s = scoreScan(r, now);
    expect(s.status).toBe("scored");
    if (s.status !== "scored") return;
    // 3 askers = 15, 2 of 3 recent = 20, 1 product = 30
    expect(s.parts.map((p) => p.points)).toEqual([15, 20, 30]);
    expect(s.total).toBe(65);
  });

  it("works out a scan's cost", () => {
    expect(scanCostCents({ inputTokens: 20000, outputTokens: 2000, searches: 4 })).toBe(16);
  });
});
