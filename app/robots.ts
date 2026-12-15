import type { MetadataRoute } from "next";
import { siteMode } from "@/lib/data/mode";

// The demonstration and development deployments stay out of search results.
export default function robots(): MetadataRoute.Robots {
  return siteMode() === "production"
    ? { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/portal", "/api"] }] }
    : { rules: [{ userAgent: "*", disallow: "/" }] };
}
