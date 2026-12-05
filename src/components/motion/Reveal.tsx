"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * ظاهر شدن هنگام ورود به viewport.
 *
 * یک‌بار اجرا می‌شود (بدون پرش هنگام اسکرول به عقب) و در حالت
 * prefers-reduced-motion کاملاً غیرفعال است. خود حرکت CSS است (کلاس .reveal در
 * globals.css) و اینجا فقط IntersectionObserver کلاس is-shown را می‌گذارد —
 * قبلاً framer-motion بود، حدود ۱۴۰ کیلوبایت جاوااسکریپت فقط برای همین، روی
 * هر صفحه.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={ref}
      className={cn("reveal", shown && "is-shown", className)}
      style={
        {
          "--reveal-y": `${y}px`,
          transitionDelay: shown && delay ? `${delay}ms` : undefined,
        } as React.CSSProperties
      }
    >
      {children}
    </Tag>
  );
}
