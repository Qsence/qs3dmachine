/** Canonical public site URL (override in Vercel: SITE_URL). */
export const SITE_HOST = "qs3dmachine.com";
export const SITE_URL = (process.env.SITE_URL || `https://${SITE_HOST}`).replace(/\/$/, "");
export const SITE_WWW = `https://www.${SITE_HOST}`;

/** Public contact addresses shown across the site. */
export const CONTACT_EMAILS = [
  "evens@qs3dprinterfilament.com",
  "sunny@qs3dprinterfilament.com",
];

/** Sister site: 3D printer filament (linked from every qs3dmachine.com page). */
export const FILAMENT_SITE_HOST = "qs3dprinterfilament.com";
export const FILAMENT_SITE_URL = `https://${FILAMENT_SITE_HOST}`;
/** Same destination via qs3dmachine.com (see vercel.json redirects). */
export const FILAMENT_SITE_PATH = "/filament/";

export const LEGACY_SITE_HOSTS = ["qsfoodmach.com", "www.qsfoodmach.com"];

export function isOurHostname(hostname) {
  const h = (hostname || "").toLowerCase();
  return h === SITE_HOST || h === `www.${SITE_HOST}` || LEGACY_SITE_HOSTS.includes(h);
}
