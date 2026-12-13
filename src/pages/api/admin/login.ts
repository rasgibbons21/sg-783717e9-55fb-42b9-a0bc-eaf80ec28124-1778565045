import { timingSafeEqual } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { rateLimit } from "@/lib/rateLimit";

function clientIp(req: NextApiRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  const first = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(",")[0]?.trim();
  return first || req.socket?.remoteAddress || "unknown";
}

function samePassword(given: unknown, expected: string): boolean {
  if (typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // 5 tries per 15 minutes per address.
  const { limited } = await rateLimit(clientIp(req), "admin-login", 5, 15 * 60);
  if (limited) {
    return res.status(429).json({ authenticated: false, error: "Too many tries. Wait 15 minutes and try again." });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    console.error("ADMIN_PASSWORD environment variable not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  if (samePassword(req.body?.password, adminPassword)) {
    return res.status(200).json({ authenticated: true });
  }

  return res.status(401).json({ authenticated: false, error: "Incorrect password" });
}
