/**
 * نشانی اصلی سایت، بدون اسلش پایانی — برای canonical، sitemap، robots و
 * داده‌ی ساختاریافته. از SITE_URL در .env.local می‌آید و باید پیش از
 * `npm run build` ست شده باشد، چون robots و sitemap هنگام build ساخته می‌شوند.
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://artaclean.com").replace(/\/+$/, "");

/**
 * کد تأیید از پنل: هم خود مقدار را می‌پذیرد و هم کل تگ
 * `<meta name="google-site-verification" content="…">` را که Search Console
 * می‌دهد — مدیر لازم نیست بداند کدام تکه را کپی کند.
 */
export function verificationToken(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return undefined;
  const fromTag = value.match(/content\s*=\s*["']([^"']+)["']/i);
  return (fromTag ? fromTag[1] : value).trim() || undefined;
}
