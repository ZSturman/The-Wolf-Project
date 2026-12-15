import type { MetadataRoute } from "next";

// Unofficial demonstration: keep it out of search results.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
