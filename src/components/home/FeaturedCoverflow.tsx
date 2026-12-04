"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import ProductVisual from "@/components/ui/ProductVisual";
import { specValue } from "@/lib/format";
import { visualScale } from "@/lib/scale";
import type { ProductCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * محصولات منتخب روی موبایل — کاروسل coverflow، به سبک بخش «چرا سفال؟».
 *
 * داخل یک قاب گرد تیره: عکس مربعی وسط با قاب سفید، کارت‌های دو طرف با
 * پرسپکتیو چرخیده، کوچک‌تر و تیره و خاکستری که از لبه پیدا هستند. زیر عکس،
 * مشخصات همان کارتِ وسط (نام، برند و مدل، توضیح کوتاه، مهم‌ترین عدد) و با
 * عوض شدن کارت، نرم عوض می‌شود.
 *
 * اسکرول بومی با scroll-snap روی مرکز — لمس و Tab بدون کد اضافه کار می‌کنند.
 * جاوااسکریپت فقط در هر فریم اسکرول، transform و تیرگی کارت‌ها را از فاصله‌شان
 * تا مرکز حساب می‌کند (فقط transform و opacity: ارزان روی GPU گوشی). خاکستری
 * شدن با یک کلاس و transition انجام می‌شود، نه فیلتر در هر فریم.
 */
export default function FeaturedCoverflow({
  products,
  categoryNames,
  brandNames,
}: {
  products: ProductCardData[];
  categoryNames: Record<string, string>;
  brandNames: Record<string, string>;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const shadeRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const raf = useRef(0);

  const paint = useCallback(() => {
    raf.current = 0;
    const track = trackRef.current;
    if (!track) return;
    const box = track.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = 0;
    let bestDist = Infinity;
    cardsRef.current.forEach((card, i) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      // فاصله از مرکز بر حسب عرض کارت: ۰ وسط، ±۱ کارت کناری.
      const d = (r.left + r.width / 2 - mid) / r.width;
      const a = Math.min(Math.abs(d), 1.4);
      card.style.transform = `perspective(900px) rotateY(${Math.max(-1, Math.min(1, d)) * 32}deg) scale(${1 - a * 0.14})`;
      card.style.zIndex = String(10 - Math.round(a * 5));
      const shade = shadeRef.current[i];
      if (shade) shade.style.opacity = String(Math.min(a * 0.6, 0.65));
      if (Math.abs(d) < bestDist) {
        bestDist = Math.abs(d);
        best = i;
      }
    });
    setActive((prev) => (prev === best ? prev : best));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(paint);
    };
    paint();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [paint]);

  const goTo = (i: number) => {
    const card = cardsRef.current[i];
    const track = trackRef.current;
    if (!card || !track) return;
    const t = track.getBoundingClientRect();
    const r = card.getBoundingClientRect();
    track.scrollBy({ left: r.left + r.width / 2 - (t.left + t.width / 2), behavior: "smooth" });
  };

  if (products.length === 0) return null;
  const p = products[active];
  const spec = p.kpis[0];
  const subtitle = [brandNames[p.brand], p.model].filter(Boolean).join(" · ");

  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#141518] pb-7 pt-6 text-center shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
      <div
        ref={trackRef}
        data-lenis-prevent-horizontal
        // عرض درصدی فرزند از جعبه محتوا حساب می‌شود، نه کل عرض: کارت ۱۰۰٪
        // محتواست (۷۰٪ قاب) و فاصله ۱۵٪ دو طرف، جای پیدا بودن کارت‌های کناری.
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-[15%] py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((item, i) => (
          <Link
            key={item.slug}
            href={`/products/${item.category}/${item.slug}`}
            ref={(el) => {
              cardsRef.current[i] = el;
            }}
            aria-label={item.name}
            className={cn(
              "relative block w-full shrink-0 snap-center overflow-hidden rounded-[24px] border-[5px] border-white/90 bg-deep will-change-transform",
              "-mx-[2%] transition-[filter] duration-300",
              i !== active && "grayscale",
            )}
          >
            <div className="relative aspect-square">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt=""
                  loading={i < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <ProductVisual
                  kind={item.category}
                  variant={item.facets.machineType}
                  brush={item.facets.brushType}
                  scale={visualScale(item.facets.areaMax)}
                  tone="deep"
                  ratio="h-full"
                  label={item.model || item.name}
                  className="absolute! inset-0"
                />
              )}
              {/* نشان مدل — مثل آیکون گرد گوشه کارت‌های «چرا سفال؟». */}
              <span className="num absolute end-3 top-3 grid h-12 min-w-12 place-items-center rounded-full bg-[#20344f]/90 px-2 text-[11px] font-bold text-white ring-1 ring-white/20">
                {item.model}
              </span>
            </div>
            <span
              ref={(el) => {
                shadeRef.current[i] = el;
              }}
              className="pointer-events-none absolute inset-0 bg-black opacity-0"
              aria-hidden
            />
          </Link>
        ))}
      </div>

      {/* مشخصات کارت وسط؛ با کلید عوض می‌شود تا هر بار نرم ظاهر شود. */}
      <div key={p.slug} className="animate-[coverflow-in_.35s_ease-out] px-6 pt-5">
        <p className="text-lg font-extrabold text-white">{p.name}</p>
        {subtitle && <p className="num mt-1.5 text-[12px] uppercase tracking-[0.2em] text-white/55">{subtitle}</p>}
        {p.tagline && <p className="mx-auto mt-3 max-w-xs text-[13.5px] leading-7 text-white/60">{p.tagline}</p>}
        {spec && (
          <p className="mt-3 flex items-baseline justify-center gap-2">
            <span dir="ltr" className={cn("text-lg font-black text-[#e08a5b]", !spec.text && "num")}>
              {specValue(spec)}
            </span>
            <span className="text-[13px] text-white/60">{spec.label}</span>
          </p>
        )}
        <div className="mt-4 flex items-center justify-center gap-3">
          {categoryNames[p.category] && (
            <span className="text-[11px] text-white/40">{categoryNames[p.category]}</span>
          )}
          <Link
            href={`/products/${p.category}/${p.slug}`}
            className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white ring-1 ring-white/15"
          >
            مشاهده دستگاه ←
          </Link>
        </div>
      </div>

      <div className="mt-5 flex justify-center gap-1">
        {products.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            aria-label={`${item.name} (${i + 1} از ${products.length})`}
            aria-current={i === active}
            onClick={() => goTo(i)}
            className="grid size-5 place-items-center"
          >
            <span
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === active ? "w-5 bg-white" : "w-1.5 bg-white/35",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
