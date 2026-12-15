/**
 * Runtime configuration.
 *
 * DATA_BACKEND selects where data lives:
 *   - "demo" (default): read-only server, deterministic sample dataset, every
 *     interactive feature runs in a browser sandbox. The public deployment.
 *   - "firestore": connected to Firestore (the emulators by default).
 *
 * SITE_MODE describes who the site is for:
 *   - "demo" (default when DATA_BACKEND=demo)
 *   - "development" (default when DATA_BACKEND=firestore) — local/staging use
 *   - "production" — operational use by The Wolf Project. Requires the
 *     firestore backend. Even then, live intake and donation links stay OFF
 *     until their own flags are set (see README "Going live").
 */
export type DataBackend = "demo" | "firestore";
export type SiteMode = "demo" | "development" | "production";

export function dataBackend(): DataBackend {
  return process.env.DATA_BACKEND === "firestore" ? "firestore" : "demo";
}

export function isConnectedMode(): boolean {
  return dataBackend() === "firestore";
}

export function siteMode(): SiteMode {
  if (!isConnectedMode()) return "demo";
  return process.env.SITE_MODE === "production" ? "production" : "development";
}

/**
 * Whether the public intake endpoint may accept applications.
 * Development (emulators) accepts them for testing; production only when
 * INTAKE_ENABLED=true is set deliberately. The admin "accepting applications"
 * setting must also be on.
 */
export function intakeEnabled(): boolean {
  const mode = siteMode();
  if (mode === "development") return true;
  if (mode === "production") return process.env.INTAKE_ENABLED === "true";
  return false;
}

/**
 * External donation link (e.g. the organisation's existing donation form).
 * Only shown in production mode and only when configured; the platform itself
 * never processes payments.
 */
export function donationUrl(): string | null {
  if (siteMode() !== "production") return null;
  const url = process.env.NEXT_PUBLIC_DONATION_URL;
  return url && /^https:\/\//.test(url) ? url : null;
}

export interface PublicSiteConfig {
  backend: DataBackend;
  site: SiteMode;
  intakeEnabled: boolean;
  donationUrl: string | null;
}

export function publicSiteConfig(): PublicSiteConfig {
  return {
    backend: dataBackend(),
    site: siteMode(),
    intakeEnabled: intakeEnabled(),
    donationUrl: donationUrl(),
  };
}
