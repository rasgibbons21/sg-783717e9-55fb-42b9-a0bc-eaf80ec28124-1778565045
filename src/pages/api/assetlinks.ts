import type { NextApiRequest, NextApiResponse } from "next";
import { bloomAppForHost } from "@/lib/apps";
import { assetLinksFor } from "@/lib/androidApps";

/** Serves /.well-known/assetlinks.json on income. and money. (the middleware rewrites it here). */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const app = bloomAppForHost(req.headers.host ?? "");
  if (!app) return res.status(404).json([]);
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.status(200).json(assetLinksFor(app));
}
