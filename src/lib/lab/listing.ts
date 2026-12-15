import { PRODUCT_FORMATS } from "@/data/lab/niches";
import type { LabProject } from "./model";

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

/**
 * A first draft of her product listing, built only from what she wrote in the Lab.
 * She edits it before using it; nothing here is invented.
 */
export function listingDraft(p: LabProject): string {
  const idea = p.ideas.find((i) => i.id === p.chosenIdeaId);
  const problem = p.problems.find((x) => x.id === idea?.problemId);
  const format = PRODUCT_FORMATS.find((f) => f.id === idea?.format)?.label.toLowerCase();
  const title = p.builder.title.trim() || idea?.title || p.name;
  const parts: string[] = [title];
  if (problem) parts.push(`${problem.text.replace(/[.!?]+$/, "")}? You're not alone.`);
  if (p.builder.promise.trim()) parts.push(p.builder.promise.trim());
  if (p.builder.buyer.trim()) parts.push(`Made for: ${p.builder.buyer.trim()}`);
  const outline = lines(p.builder.outline);
  if (outline.length) parts.push(`What's inside${format ? ` this ${format}` : ""}:\n${outline.map((l) => `• ${l}`).join("\n")}`);
  parts.push("This is a digital download. Nothing is shipped.");
  return parts.join("\n\n");
}

export function planIsEmpty(p: LabProject): boolean {
  return !p.builder.title.trim() && !p.builder.promise.trim() && !p.builder.outline.trim();
}
