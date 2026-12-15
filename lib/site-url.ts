const DEFAULT_SITE_URL = "https://the-wolf-pack.vercel.app";

export function getSiteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const REPO_URL = "https://github.com/ZSturman/The-Wolf-Project";
