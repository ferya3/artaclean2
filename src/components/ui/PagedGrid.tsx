"use client";

import { Children, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * کاروسل ساده صفحه‌ای: فرزندان چندتا‌چندتا در صفحه‌های تمام‌عرض (گرید
 * دوستونه)، و صفحه‌ها با کشیدن انگشت عوض می‌شوند. scroll-snap بومی؛
 * جاوااسکریپت فقط نقطه‌ی صفحه‌ی فعال را به‌روز می‌کند و نقطه‌ها دکمه‌اند.
 */
export default function PagedGrid({
  perPage = 4,
  label,
  className,
  children,
}: {
  perPage?: number;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const items = Children.toArray(children);
  const pages: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));

  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      // در RTL مقدار scrollLeft منفی است؛ قدرمطلق برای هر دو جهت درست است.
      setPage(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({ left: (rtl ? -1 : 1) * i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="کاروسل" aria-label={label} className={className}>
      <div
        ref={trackRef}
        data-lenis-prevent-horizontal
        className="flex snap-x snap-mandatory items-start overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((group, i) => (
          <div
            key={i}
            className="grid w-full shrink-0 snap-start grid-cols-2 gap-3"
            aria-label={`صفحه ${i + 1} از ${pages.length}`}
          >
            {group}
          </div>
        ))}
      </div>

      {pages.length > 1 && (
        <div className="mt-4 flex justify-center gap-1">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`صفحه ${i + 1} از ${pages.length}`}
              aria-current={i === page}
              onClick={() => goTo(i)}
              className="grid size-5 place-items-center"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === page ? "w-5 bg-accent" : "w-1.5 bg-line",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
