import Anthropic from "@anthropic-ai/sdk";
import type { BetaContentBlock, BetaMessage, BetaMessageParam, MessageCreateParamsNonStreaming } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { NextApiRequest, NextApiResponse } from "next";
import { requireLoggedInUser, sendAuthError } from "@/lib/requireProUser";
import { rateLimit, RATE_LIMIT_RESPONSE } from "@/lib/rateLimit";
import { rejectOversizedBody } from "@/lib/validateInput";
import { getLabPlan, labAdmin } from "@/lib/lab/membership.server";
import { LAB_PLANS } from "@/lib/lab/plans";
import {
  SCAN_BLOCKED_DOMAINS,
  SCAN_CACHE_DAYS,
  SCAN_GLOBAL_DAILY_DEFAULT,
  SCAN_MAX_SEARCHES,
  SCAN_SYSTEM,
  buildScanResult,
  cleanScanTopic,
  scanKey,
  scanPrompt,
  type FoundPage,
  type ScanResult,
} from "@/lib/lab/webScan";

// A scan does up to 4 web searches and can take a minute.
export const config = { maxDuration: 120 };

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const DAY_MS = 86400000;
const NOT_READY = "Web scans aren't switched on yet.";

// Server-side fallbacks: if the main model declines a request, the API retries it on a fallback model.
// The field isn't in this SDK version's types yet, so it is added here.
type ScanParams = MessageCreateParamsNonStreaming & { fallbacks?: "default" };

function foundPages(content: BetaContentBlock[]): FoundPage[] {
  const pages: FoundPage[] = [];
  for (const block of content) {
    if (block.type !== "web_search_tool_result" || !Array.isArray(block.content)) continue;
    for (const r of block.content) pages.push({ url: r.url, title: r.title, pageAge: r.page_age ?? null });
  }
  return pages;
}

async function runScan(prompt: string) {
  const messages: BetaMessageParam[] = [{ role: "user", content: prompt }];
  const found: FoundPage[] = [];
  const usage = { inputTokens: 0, outputTokens: 0, searches: 0 };
  let last: BetaMessage | null = null;
  // A long search turn can pause; it is resumed by sending the reply back as it came, at most twice.
  const model = process.env.LAB_SCAN_MODEL || "claude-opus-5-5";
  // Haiku has no server-side fallback, so the fallback settings go only with the other models.
  const fallback = model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
  for (let round = 0; round < 3; round++) {
    const params: ScanParams = {
      model,
      max_tokens: 6000,
      system: SCAN_SYSTEM,
      messages,
      output_config: { effort: "low" },
      tools: [
        {
          type: "web_search_20260209",
          name: "web_search",
          max_uses: SCAN_MAX_SEARCHES,
          blocked_domains: SCAN_BLOCKED_DOMAINS,
          // Search results come straight back to Pansy, so the server sees every page she was given.
          allowed_callers: ["direct"],
        },
      ],
      ...fallback,
      ...(last?.container?.id ? { container: last.container.id } : {}),
    };
    last = await anthropic.beta.messages.create(params);
    usage.inputTokens += last.usage.input_tokens + (last.usage.cache_creation_input_tokens ?? 0) + (last.usage.cache_read_input_tokens ?? 0);
    usage.outputTokens += last.usage.output_tokens;
    usage.searches += last.usage.server_tool_use?.web_search_requests ?? 0;
    found.push(...foundPages(last.content));
    if (last.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: last.content });
  }
  const text = (last?.content ?? []).filter((b) => b.type === "text").map((b) => (b.type === "text" ? b.text : "")).join("\n");
  return { text, found, usage, stopReason: last?.stop_reason ?? null };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const auth = await requireLoggedInUser(req);
  if (auth.error !== null) return sendAuthError(res, auth.error);
  if (rejectOversizedBody(req, res)) return;

  const { limited } = await rateLimit(auth.user.id, "lab-scan", 6, 3600);
  if (limited) return res.status(429).json(RATE_LIMIT_RESPONSE);

  const topic = cleanScanTopic(req.body);
  if (!topic) return res.status(400).json({ error: "Write the problem first, in a few words." });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: NOT_READY });

  const db = labAdmin();
  const key = scanKey(topic);
  const since = new Date(Date.now() - DAY_MS).toISOString();

  // 1. A saved scan of the same topic from the last few days is free and doesn't count.
  const cached = await db.from("lab_scan_cache").select("result,created_at").eq("key", key).maybeSingle();
  if (cached.error) {
    console.error("Lab scan cache unavailable:", cached.error.message);
    return res.status(503).json({ error: NOT_READY });
  }
  const row = cached.data as { result: ScanResult; created_at: string } | null;
  if (row && Date.now() - new Date(row.created_at).getTime() < SCAN_CACHE_DAYS * DAY_MS) {
    return res.status(200).json({ result: row.result, fromCache: true });
  }

  // 2. Hold a place first, then count, so two scans at once can't both slip under the cap.
  const plan = await getLabPlan(auth.user.id);
  const perDay = LAB_PLANS[plan].scansPerDay;
  const globalMax = Number(process.env.LAB_SCAN_DAILY_MAX) || SCAN_GLOBAL_DAILY_DEFAULT;
  const held = await db.from("lab_scans").insert({ user_id: auth.user.id, cache_key: key } as never).select("id").single();
  const scanId = (held.data as unknown as { id: number } | null)?.id;
  if (held.error || !scanId) {
    console.error("Lab scan log unavailable:", held.error?.message);
    return res.status(503).json({ error: NOT_READY });
  }
  const release = () => db.from("lab_scans").delete().eq("id", scanId);

  const [mine, everyone] = await Promise.all([
    db.from("lab_scans").select("id", { count: "exact", head: true }).eq("user_id", auth.user.id).gte("created_at", since),
    db.from("lab_scans").select("id", { count: "exact", head: true }).gte("created_at", since),
  ]);
  if (mine.error || everyone.error || mine.count === null || everyone.count === null) {
    await release();
    return res.status(503).json({ error: NOT_READY });
  }
  if (mine.count > perDay) {
    await release();
    return res.status(429).json({
      error:
        plan === "free"
          ? `You've used today's free web scan. Another opens tomorrow, or see the Lab plans for more.`
          : `You've used today's ${perDay} web scans. More open tomorrow.`,
      limit: "daily",
    });
  }
  if (everyone.count > globalMax) {
    await release();
    return res.status(429).json({ error: "Pansy has done all the web scans she can today. Please try again tomorrow.", limit: "global" });
  }

  // 3. Scan the web.
  try {
    const { text, found, usage, stopReason } = await runScan(scanPrompt(topic));
    await db
      .from("lab_scans")
      .update({ status: stopReason === "refusal" ? "declined" : "done", searches: usage.searches, input_tokens: usage.inputTokens, output_tokens: usage.outputTokens } as never)
      .eq("id", scanId);
    if (stopReason === "refusal") return res.status(422).json({ error: "Pansy can't research that topic. Try describing the problem another way." });
    const result = buildScanResult(text, found, topic, usage.searches);
    if (!result) return res.status(502).json({ error: "Pansy couldn't finish the scan. Please try again in a moment." });
    await db.from("lab_scan_cache").upsert({ key, result, created_at: new Date().toISOString() } as never);
    return res.status(200).json({ result, fromCache: false });
  } catch (error: unknown) {
    console.error("Lab scan route error:", error);
    // A scan that never reached the web doesn't use up a member's daily scan.
    await release();
    return res.status(500).json({ error: "Pansy couldn't finish the scan. Please try again in a moment." });
  }
}
