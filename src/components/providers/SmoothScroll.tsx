"use client";

import { useEffect } from "react";

/**
 * اسکرول نرم.
 *
 * سه نکته که اگر رعایت نشوند، اسکرول نرم به‌جای بهتر کردن سایت خرابش می‌کند:
 *
 * ۱) Lenis و ScrollTrigger باید یک حلقه زمانی مشترک داشته باشند. اگر هرکدام
 *    requestAnimationFrame خودش را بزند، انیمیشن‌های اسکرول یک فریم عقب
 *    می‌افتند و لرزش دیده می‌شود. پس ticker خود GSAP، lenis.raf را صدا می‌زند.
 *
 * ۲) در prefers-reduced-motion اصلاً فعال نمی‌شود. اسکرول نرم برای کسی که
 *    حساسیت حرکتی دارد یک مانع دسترسی‌پذیری است، نه یک جلوه.
 *
 * ۳) لینک‌های لنگردار (#specs در صفحه محصول) باید از خود Lenis عبور کنند،
 *    وگرنه پرش ناگهانی می‌کنند در حالی که بقیه صفحه نرم است.
 *
 * ۴) فقط روی ماوس و ترک‌پد. روی صفحه لمسی Lenis کاری نمی‌کرد (syncTouch
 *    خاموش است) ولی خودش و GSAP (حدود ۱۵۰ کیلوبایت) روی هر گوشی دانلود و
 *    اجرا می‌شدند. حالا هر دو فقط همان‌جا که لازم‌اند با import پویا می‌آیند.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    void Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          syncTouch: false,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        const onAnchorClick = (e: MouseEvent) => {
          const anchor = (e.target as HTMLElement)?.closest?.('a[href^="#"]');
          if (!anchor) return;
          const id = anchor.getAttribute("href");
          if (!id || id === "#") return;
          const target = document.querySelector(id);
          if (!target) return;
          e.preventDefault();
          // آفست = ارتفاع هدر چسبان + زیرمنوی صفحه محصول
          lenis.scrollTo(target as HTMLElement, { offset: -120 });
        };

        document.addEventListener("click", onAnchorClick);

        cleanup = () => {
          document.removeEventListener("click", onAnchorClick);
          gsap.ticker.remove(raf);
          lenis.destroy();
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
