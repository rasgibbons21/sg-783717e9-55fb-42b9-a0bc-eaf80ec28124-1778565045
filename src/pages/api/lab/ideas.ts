import Anthropic from "@anthropic-ai/sdk";
import type { NextApiRequest, NextApiResponse } from "next";
import { requireLoggedInUser, sendAuthError } from "@/lib/requireProUser";
import { rateLimit, RATE_LIMIT_RESPONSE } from "@/lib/rateLimit";
import { rejectOversizedBody } from "@/lib/validateInput";
import { getLabPlan } from "@/lib/lab/membership.server";
import { LAB_PLANS } from "@/lib/lab/plans";
import { IDEAS_SYSTEM, cleanIdeaRequest, ideaPrompt, parseIdeas } from "@/lib/lab/aiIdeas";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const auth = await requireLoggedInUser(req);
  if (auth.error !== null) return sendAuthError(res, auth.error);
  if (rejectOversizedBody(req, res)) return;

  const { limited } = await rateLimit(auth.user.id, "lab-ideas", 10, 3600);
  if (limited) return res.status(429).json(RATE_LIMIT_RESPONSE);

  const plan = await getLabPlan(auth.user.id);
  const daily = await rateLimit(auth.user.id, `lab-ideas-day-${plan}`, LAB_PLANS[plan].ideasPerDay, 86400);
  if (daily.limited) {
    return res.status(429).json({
      error: plan === "free"
        ? `You've used today's ${LAB_PLANS.free.ideasPerDay} free idea sessions. More open tomorrow, or see the Lab plans for more.`
        : "You've used today's idea sessions. More open tomorrow.",
      limit: "daily",
    });
  }

  const request = cleanIdeaRequest(req.body);
  if (!request) return res.status(400).json({ error: "Add a problem first, in a few words." });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "Pansy's idea help isn't available right now." });

  try {
    const result = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1200,
      system: IDEAS_SYSTEM,
      messages: [{ role: "user", content: ideaPrompt(request) }],
    });
    const block = result.content.find((b) => b.type === "text");
    const ideas = parseIdeas(block?.type === "text" ? block.text : "");
    if (ideas.length === 0) return res.status(502).json({ error: "Pansy couldn't come up with ideas just now. Please try again." });
    return res.status(200).json({ ideas });
  } catch (error: unknown) {
    console.error("Lab ideas route error:", error);
    return res.status(500).json({ error: "Pansy couldn't come up with ideas just now. Please try again in a moment." });
  }
}
