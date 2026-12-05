/**
 * srcset برای عکس‌های سایت — تا گوشی به‌جای عکس ۱۶۰۰ پیکسلی، ۴۸۰ یا ۷۶۸ را
 * بگیرد (PageSpeed: «Properly size images» و LCP).
 *
 * - عکس آپلودی (`/uploads/<hash>.webp`): نسخه‌ها را route آپلود با `?w=` می‌سازد.
 * - عکس پیش‌فرض (`/stock/<id>.webp`, ۹۰۰ پیکسل): نسخه‌های `-w480` و `-w768`
 *   از پیش کنار خودش در public/stock ساخته شده‌اند.
 * - هر نشانی دیگر: بدون srcset (همان src).
 *
 * تابع خالص است و در کامپوننت‌های سرور و کلاینت هر دو کار می‌کند.
 */
export const RESPONSIVE_WIDTHS = [480, 768, 1200] as const;

const UPLOAD = /^\/uploads\/[a-f0-9]{16}\.webp$/;
const STOCK = /^\/stock\/([\w-]+)\.webp$/;

/**
 * @param original پهنای عکس اصلی؛ آپلود معمولی ۱۶۰۰ و بنر دسکتاپ ۲۴۰۰.
 */
export function srcSetFor(src: string | undefined, original = 1600): string | undefined {
  if (!src) return undefined;
  if (UPLOAD.test(src)) {
    return [...RESPONSIVE_WIDTHS.map((w) => `${src}?w=${w} ${w}w`), `${src} ${original}w`].join(", ");
  }
  const stock = src.match(STOCK);
  if (stock && !/-w\d+$/.test(stock[1])) {
    return `/stock/${stock[1]}-w480.webp 480w, /stock/${stock[1]}-w768.webp 768w, ${src} 900w`;
  }
  return undefined;
}
