import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { ALL_STEPS } from "@/lib/journey/stages";

/** Every internal link written in the code must open a real page, so no button leads nowhere. */
const PAGES = "src/pages";

function pageExists(href: string): boolean {
  const clean = href.split(/[#?]/)[0].replace(/\/$/, "") || "/index";
  if (clean.startsWith("/api/") || /\.[a-z0-9]+$/i.test(clean)) return true; // API routes and files are not pages
  if (fs.existsSync(`${PAGES}${clean}.tsx`) || fs.existsSync(`${PAGES}${clean}/index.tsx`)) return true;
  const dir = path.dirname(`${PAGES}${clean}`);
  // A dynamic route: either [slug].tsx or a [slug]/index.tsx folder beside the path.
  return (
    fs.existsSync(dir) &&
    fs.readdirSync(dir).some((f) => /^\[[^\]]+\]\.tsx$/.test(f) || (/^\[[^\]]+\]$/.test(f) && fs.existsSync(path.join(dir, f, "index.tsx"))))
  );
}

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|ts)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) && !p.startsWith("src/pages/api")) out.push(p);
  }
  return out;
}

describe("internal links", () => {
  it("every journey task opens a real page", () => {
    for (const step of ALL_STEPS) expect(pageExists(step.href), `${step.id} -> ${step.href}`).toBe(true);
  });

  it("every link written in the app opens a real page", () => {
    const bad: string[] = [];
    const pattern = /(?:href|to|cta|link|path)\s*[:=]\s*\{?\s*["'`](\/[a-z0-9\-/_]*)(?:[?#][^"'`]*)?["'`]/gi;
    for (const file of walk("src")) {
      const text = fs.readFileSync(file, "utf8");
      for (const m of text.matchAll(pattern)) {
        const href = m[1];
        if (href.includes("${") || href === "/") continue;
        if (!pageExists(href)) bad.push(`${file}: ${href}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
