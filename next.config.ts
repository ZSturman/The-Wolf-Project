import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const connected = process.env.DATA_BACKEND === "firestore";
const production = connected && process.env.SITE_MODE === "production";

/**
 * Content Security Policy. The demo loads no third-party scripts, images or
 * fonts. Connected mode additionally allows Firebase Auth endpoints/emulator.
 */
const connectSrc = ["'self'"];
if (connected) {
  connectSrc.push("https://identitytoolkit.googleapis.com", "https://securetoken.googleapis.com");
  if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST) {
    connectSrc.push(`http://${process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST}`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${connectSrc.join(" ")}${isDev ? " ws: wss:" : ""}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "DENY" },
          ...(production ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
    ];
  },
  async redirects() {
    // Routes from the previous prototype, consolidated into the new structure.
    return [
      { source: "/impact", destination: "/transparency", permanent: true },
      { source: "/our-promise", destination: "/transparency", permanent: true },
      { source: "/our-story", destination: "/about", permanent: true },
      { source: "/contact", destination: "/about", permanent: true },
      { source: "/for-vets", destination: "/how-it-works", permanent: true },
      { source: "/join-the-pack", destination: "/donate", permanent: true },
      { source: "/membership", destination: "/donate", permanent: true },
      { source: "/community-fundraisers", destination: "/donate", permanent: true },
      { source: "/shop/:path*", destination: "/", permanent: true },
      { source: "/shop", destination: "/", permanent: true },
      { source: "/admin/login", destination: "/admin", permanent: false },
    ];
  },
};

export default nextConfig;
