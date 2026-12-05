"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * آیا عنصر الان در صفحه دیده می‌شود؟
 *
 * برای کاروسل‌هایی که خودکار جلو می‌روند: پیش از این، «پرکاربردترین‌ها» و
 * چرخ «چرا ما» پایین صفحه هم هر ۳.۴ ثانیه رندر React، محاسبه استایل و
 * ترنزیشن blur داشتند، حتی وقتی کسی آن‌ها را نمی‌دید. روی گوشی کند همین
 * کار، چند ثانیه بعد از باز شدن صفحه یک کار ۴۰۰ میلی‌ثانیه‌ای روی رشته اصلی
 * می‌ساخت — درست در بازه‌ای که PageSpeed آن را Total Blocking Time حساب
 * می‌کند. حالا فقط وقتی دیده می‌شوند می‌چرخند؛ باتری گوشی هم کمتر مصرف می‌شود.
 *
 * عنصر display:none هم «دیده نمی‌شود» حساب می‌شود (نسخه دسکتاپ روی گوشی و
 * برعکس). بدون IntersectionObserver همیشه true است تا رفتار قبلی بماند.
 */
export function useInView(ref: RefObject<Element | null>, threshold = 0.35): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return inView;
}
