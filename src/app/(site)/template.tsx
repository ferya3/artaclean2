"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * بار اولی که صفحه در این تب باز می‌شود؟ — متغیر ماژول، نه state: template
 * در هر پیمایش دوباره mount می‌شود و state از دست می‌رود. روی سرور هیچ effectی
 * اجرا نمی‌شود، پس سرور همیشه نسخه بی‌گذار را می‌سازد و با hydration بار اول
 * یکی است.
 */
let firstLoad = true;

/**
 * گذار بین صفحات.
 *
 * template.tsx (نه layout.tsx) چون باید در هر پیمایش دوباره mount شود.
 *
 * گذار فقط روی پیمایش داخل سایت است، نه بار اول: قبلاً کل صفحه با opacity
 * صفر از سرور می‌آمد و تا اجرای جاوااسکریپت پنهان می‌ماند — روی گوشی با CPU
 * کند، ۴.۷ ثانیه صفحه سفید با اینکه عکس بنر از ثانیه اول رسیده بود (LCP در
 * PageSpeed). حرکت با CSS است (.page-enter در globals.css، که در
 * prefers-reduced-motion خاموش است)، نه framer-motion. فقط «ورود» دارد و
 * خیلی کوتاه است؛ گذار خروج یعنی کاربر منتظر محو شدن صفحه قبل بماند.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [animate] = useState(() => !firstLoad);

  useEffect(() => {
    firstLoad = false;
  }, []);

  if (!animate) return <>{children}</>;

  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
