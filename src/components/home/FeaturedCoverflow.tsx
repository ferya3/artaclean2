"use client";

import {
  Bot,
  Brush,
  CloudFog,
  Disc3,
  Droplets,
  FlaskConical,
  Sofa,
  Sparkles,
  SprayCan,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import ProductVisual from "@/components/ui/ProductVisual";
import { specValue } from "@/lib/format";
import { srcSetFor } from "@/lib/responsive";
import { useInView } from "@/lib/use-in-view";
import { visualScale } from "@/lib/scale";
import type { ProductCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * محصولات منتخب روی موبایل — همان کاروسل «چرا سفال؟» سایت کیان‌بهساز
 * (resources/js/alpine/feature-carousel.js در ریپوی kian)، با رنگ‌های نسخه‌ی
 * روشنش — بخش «از خاک تا سازه» (process.blade.php): قاب روشن، لبه‌ی کارت هم‌رنگ
 * زمینه و متن تیره.
 *
 * کارت‌ها ردیف نیستند، دسته‌اند: همه روی هم در یک خانه‌ی مربعی. کارت فعال
 * جلوست؛ بعدی و قبلی ۹۶ پیکسل به دو طرف، ۸۵٪ اندازه، ۴۰٪ شفافیت و ۳ درجه
 * کج پشتش می‌مانند؛ بقیه پنهان. عکس کارت‌های پشتی خاکستری، تیره و کمی محو.
 * شرح‌ها هم روی هم در یک خانه‌ی grid‌اند و جابه‌جا محو می‌شوند، تا ارتفاع با
 * هر تعویض نپرد.
 *
 * ضربه روی کارت یک قدم جلو؛ کشیدن انگشت جلو یا عقب؛ هر ۳.۴ ثانیه خودش جلو
 * می‌رود و با هر تعامل زمان‌بندی از نو شروع می‌شود. حرکت فقط transform و
 * opacity با منحنی فنری ۲۹۰ میلی‌ثانیه (globals.css، .fc-card).
 *
 * کشیدن: نه preventDefault و نه touch-action — اسکرول عمودی صفحه بومی می‌ماند
 * و تصمیم در پایان لمس گرفته می‌شود.
 */

const AUTOPLAY_MS = 3400;
const SWIPE_MIN = 44;

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "floor-scrubbers": Droplets,
  "industrial-vacuum-cleaners": Wind,
  sweepers: Brush,
  "pressure-washers": SprayCan,
  "carpet-extractors": Sofa,
  "single-disc-machines": Disc3,
  "steam-cleaners": CloudFog,
  "robotic-cleaning": Bot,
  "cleaning-chemicals": FlaskConical,
  accessories: Wrench,
};

export default function FeaturedCoverflow({
  products,
  brandNames,
}: {
  products: ProductCardData[];
  brandNames: Record<string, string>;
}) {
  const count = products.length;
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  // هر تعامل زمان‌بندی را از نو شروع می‌کند؛ این شمارنده effect را دوباره می‌اندازد.
  const [kick, setKick] = useState(0);
  const inView = useInView(rootRef);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    // فقط وقتی دیده می‌شود (useInView): نه پایین صفحه، نه پنهان با breakpoint.
    if (reduced || paused || !inView || count < 2) return;
    const id = window.setInterval(() => setStep((s) => s + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused, inView, count, kick]);

  const index = ((step % count) + count) % count;

  /** فاصله‌ی علامت‌دار تا کارت فعال، در بازه‌ی [−n/2، n/2). */
  const offset = useCallback(
    (i: number) => {
      const half = count / 2;
      return ((((i - index + half) % count) + count) % count) - half;
    },
    [count, index],
  );

  const nudge = (by: number) => {
    setStep((s) => s + by);
    setKick((k) => k + 1);
  };

  if (count === 0) return null;

  const cardStyle = (i: number): React.CSSProperties => {
    const d = offset(i);
    const near = d === -1 || d === 1;
    // راست‌به‌چپ: بعدی از چپ می‌آید و قبلی سمت راست می‌ماند.
    const x = d === -1 ? 96 : d === 1 ? -96 : 0;
    const tilt = d === -1 ? 3 : d === 1 ? -3 : 0;
    const scale = d === 0 ? 1 : near ? 0.85 : 0.7;
    return {
      transform: `translateX(${x}px) rotate(${tilt}deg) scale(${scale})`,
      opacity: d === 0 ? 1 : near ? 0.4 : 0,
      zIndex: d === 0 ? 20 : near ? 10 : 0,
    };
  };

  return (
    <div ref={rootRef}>
      <div
        role="group"
        aria-roledescription="کاروسل"
        aria-label="پرکاربردترین دستگاه‌ها"
        aria-live="polite"
        tabIndex={0}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onClick={() => {
          // بعضی مرورگرها پایان کشیدن را click هم می‌فرستند؛ یک قدم کافی است.
          if (swiped.current) {
            swiped.current = false;
            return;
          }
          nudge(1);
        }}
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          touch.current = { x: t.clientX, y: t.clientY };
          swiped.current = false;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) <= Math.abs(dy)) return;
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const forward = rtl ? dx > 0 : dx < 0;
          swiped.current = true;
          nudge(forward ? 1 : -1);
        }}
        onKeyDown={(e) => {
          const by = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
          if (by === undefined) return;
          e.preventDefault();
          nudge(by);
        }}
        className="flex flex-col items-center rounded-[2rem] border border-line bg-canvas px-6 py-6 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
      >
        <div className="relative aspect-square w-full max-w-[21rem]">
          {products.map((p, i) => {
            const active = offset(i) === 0;
            const Icon = CATEGORY_ICONS[p.category] ?? Sparkles;
            const look = cn(
              "h-full w-full transition-[filter] duration-700",
              !active && "grayscale brightness-75 blur-[2px]",
            );
            return (
              <div
                key={p.slug}
                className="fc-card absolute inset-0 origin-center overflow-hidden rounded-[1.75rem] border-4 border-white bg-white shadow-[0_2px_4px_rgb(23_23_23/0.05),0_28px_60px_-24px_rgb(23_23_23/0.28)]"
                style={cardStyle(i)}
                aria-hidden={!active}
              >
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    srcSet={srcSetFor(p.image)}
                    sizes="(max-width: 639px) 75vw, 380px"
                    alt={active ? p.name : ""}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className={cn(look, "object-cover")}
                  />
                ) : (
                  <ProductVisual
                    kind={p.category}
                    variant={p.facets.machineType}
                    brush={p.facets.brushType}
                    scale={visualScale(p.facets.areaMax)}
                    ratio="h-full"
                    label={p.model || p.name}
                    className={look}
                  />
                )}

                {/* نشان دسته — روی کارت پشتی هم تنها چیزی است که دیده می‌شود. */}
                <span
                  className="absolute start-5 top-5 grid size-11 place-items-center rounded-full border border-white/30 bg-deep/80 text-white"
                  aria-hidden
                >
                  <Icon className="size-5" strokeWidth={1.7} />
                </span>
              </div>
            );
          })}
        </div>

        {/* شرح‌ها روی هم در یک خانه‌ی grid، تا ارتفاع با هر تعویض نپرد. */}
        <div className="mt-6 grid w-full max-w-[22rem]">
          {products.map((p, i) => {
            const active = offset(i) === 0;
            const spec = p.kpis[0];
            const en = [brandNames[p.brand], p.model].filter(Boolean).join(" · ");
            return (
              <div
                key={p.slug}
                className="col-start-1 row-start-1 text-center transition-opacity duration-500"
                style={{ opacity: active ? 1 : 0 }}
                aria-hidden={!active}
              >
                <h3 className="text-[1.0625rem] font-extrabold leading-tight text-ink">{p.name}</h3>
                {en && <p className="num mt-1 text-[11px] uppercase tracking-[0.14em] text-muted">{en}</p>}
                {p.tagline && <p className="mt-3 text-[13px] leading-relaxed text-muted">{p.tagline}</p>}
                {spec && (
                  <p className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2">
                    <span
                      dir="ltr"
                      className={cn("text-[1.0625rem] font-extrabold leading-tight text-accent", !spec.text && "num")}
                    >
                      {specValue(spec)}
                    </span>
                    <span className="text-[13px] text-muted">{spec.label}</span>
                  </p>
                )}
                <Link
                  href={`/products/${p.category}/${p.slug}`}
                  tabIndex={active ? 0 : -1}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    "mt-4 inline-flex rounded-full bg-surface px-4 py-1.5 text-xs font-bold text-ink ring-1 ring-line",
                    !active && "pointer-events-none",
                  )}
                >
                  مشاهده دستگاه ←
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
