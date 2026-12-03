import type { MetadataRoute } from "next";

/**
 * نشانی sitemap از SITE_URL می‌آید، همان متغیری که sitemap و canonical
 * می‌خوانند. این فایل هنگام build استاتیک می‌شود، پس SITE_URL باید پیش از
 * `npm run build` در .env.local باشد.
 */
const BASE = process.env.SITE_URL ?? "https://example.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/search", "/compare", "/admin"] }],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
