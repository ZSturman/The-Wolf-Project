import { siteMode } from "@/lib/data/mode";

/** Public URL of the demonstration deployment. */
export const DEMO_SITE_URL = "https://the-wolf-pack.vercel.app";
export const REPO_URL = "https://github.com/ZSturman/The-Wolf-Project";

/**
 * Canonical site URL. NEXT_PUBLIC_SITE_URL (e.g. the official domain) is only
 * honoured in production mode so the demo never presents itself as the
 * official site in metadata or the RSS feed.
 */
export function getSiteUrl(): string {
  const configured = siteMode() === "production" ? process.env.NEXT_PUBLIC_SITE_URL : process.env.DEMO_SITE_URL;
  const value = configured || DEMO_SITE_URL;
  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    return DEMO_SITE_URL;
  }
}
