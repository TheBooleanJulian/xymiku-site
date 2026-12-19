// Shared site constants, used by metadata, JSON-LD, robots/sitemap and links.
// NEXT_PUBLIC_SITE_URL lets the Workers Builds env or a local build override
// the canonical origin. It defaults to the live custom subdomain; set
// NEXT_PUBLIC_SITE_URL=https://xymiku39.com when the apex cuts over from Notion.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://xymiku-site.xymiku39.com").replace(/\/$/, "");
export const SITE_NAME = "XYMIKU.39 // VISUAL UPLINK";
export const SITE_TITLE = "XYMIKU.39 // Visual Uplink";
export const SITE_DESCRIPTION =
  "Five years of Hatsune Miku cosplay photography by Xymiku.39 — event photo delivery, the full archive, and human-made fanart & art commissions.";
export const INSTAGRAM_URL = "https://www.instagram.com/xymiku.39/";
export const CONTACT_EMAIL = "xymiku.39@xymiku39.com";
export const FANART_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Fanart / Art Comm")}`;
