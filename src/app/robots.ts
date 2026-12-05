import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/**
 * نشانی sitemap از SITE_URL می‌آید، همان متغیری که sitemap و canonical
 * می‌خوانند. این فایل هنگام build استاتیک می‌شود، پس SITE_URL باید پیش از
 * `npm run build` در .env.local باشد.
 */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/search", "/compare", "/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
