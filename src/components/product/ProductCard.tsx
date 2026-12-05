"use client";

import Link from "next/link";

import { useCompare } from "@/store/compare";
import { Badge } from "@/components/ui/card";
import { SpecBar } from "@/components/ui/Primitives";
import ProductVisual from "@/components/ui/ProductVisual";
import { useIndustryNames, useSpecRatio } from "@/components/providers/SiteData";
import { specValue, toman } from "@/lib/format";
import { visualScale } from "@/lib/scale";
import type { ProductCardData } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * کارت محصول صنعتی.
 * عکس + نام + قیمت کافی نیست: خریدار صنعتی بر اساس راندمان، عرض کار و ظرفیت
 * تصمیم می‌گیرد — پس همان‌ها روی کارت می‌آیند، هرکدام با نوار نسبت تا عدد در
 * مقیاس کاتالوگ معنا پیدا کند.
 *
 * زیر sm کارت فشرده است تا دو کارت کنار هم جا شوند (عکس مربعی، نام، مهم‌ترین
 * مشخصه و قیمت): کارت کامل روی گوشی ۷۰۰ پیکسل بود و صفحه دسته با ده محصول،
 * هفت هزار پیکسل اسکرول.
 */
export default function ProductCard({
  product,
  compact = false,
}: {
  product: ProductCardData;
  compact?: boolean;
}) {
  const { has, toggle, full } = useCompare();
  const ratioOf = useSpecRatio();
  const names = useIndustryNames();
  const inCompare = has(product.slug);
  const href = `/products/${product.category}/${product.slug}`;

  const industryNames = product.applications
    .slice(0, 3)
    .map((a) => names[a.industry])
    .filter(Boolean);

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      {/* خط لهجه بالای کارت — فقط هنگام hover */}
      <span
        className="absolute inset-x-0 top-0 z-10 h-0.5 origin-[inline-start] scale-x-0 bg-gradient-to-l from-accent to-accent-2 transition-transform duration-500 ease-out group-hover:scale-x-100"
        aria-hidden
      />

      <Link href={href} className="relative block overflow-hidden">
        <ProductVisual
          kind={product.category}
          variant={product.facets.machineType}
          label={product.model}
          scale={visualScale(product.facets.areaMax)}
          brush={product.facets.brushType}
          src={product.image}
          ratio="aspect-square sm:aspect-[5/4]"
          className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
        />

        {/* محو شدن به سمت بدنه کارت */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />

        <span className="absolute start-3 top-3 hidden flex-wrap gap-1.5 sm:flex">
          {product.badges?.map((b) => (
            <Badge key={b} variant="accent">
              {b}
            </Badge>
          ))}
        </span>

        {/* عمداً num روی span بیرونی نیست: .num مقدار direction را ltr می‌کند و
            آن‌وقت end-3 به‌جای چپ، سمت راست محاسبه می‌شود و با برچسب‌ها تداخل می‌کند. */}
        <span className="absolute end-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur sm:end-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
          <span className="num">{product.model}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        {product.subcategory && (
          <p className="mb-2 hidden text-[11px] sm:block font-semibold uppercase tracking-wider text-accent">
            {product.subcategory}
          </p>
        )}

        <h3 className="line-clamp-2 text-sm font-bold leading-6 sm:line-clamp-none sm:text-[17px] sm:leading-7">
          <Link href={href} className="transition-colors hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 hidden text-sm leading-6 text-muted sm:block">{product.tagline}</p>

        {/* موبایل: فقط مهم‌ترین مشخصه، یک خط. */}
        {!compact && product.kpis[0] && (
          <p className="mt-1.5 text-xs text-muted sm:hidden">
            <span className={product.kpis[0].text ? "" : "num"}>{specValue(product.kpis[0])}</span>
          </p>
        )}

        {!compact && (
          <dl className="mt-5 hidden space-y-3 sm:block">
            {product.kpis.slice(0, 3).map((spec) => {
              const ratio = ratioOf(spec.key, spec.value);
              return (
                // dl > div > (dt, dd, dd): نوار نسبت هم یک dd است، نه عنصر آزاد
                // کنار dt/dd — ساختار نامعتبر برای صفحه‌خوان (Lighthouse).
                <div key={spec.key} className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className={`font-bold ${spec.text ? "" : "num"}`}>{specValue(spec)}</dd>
                  {ratio !== null && (
                    <dd className="w-full" aria-hidden>
                      <SpecBar ratio={ratio} />
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        )}

        {industryNames.length > 0 && (
          <div className="mt-5 hidden flex-wrap gap-1.5 sm:flex">
            {industryNames.map((name) => (
              <span key={name} className="rounded-md bg-ink/[0.04] px-2 py-1 text-[11px] text-muted">
                {name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3 sm:pt-5">
          <div className="mb-2.5 flex items-baseline justify-between sm:mb-3">
            {product.priceMode === "listed" && product.price ? (
              <span className="text-sm font-extrabold sm:text-base">{toman(product.price)}</span>
            ) : (
              <span className="text-xs text-muted">
                <span className="sm:hidden">استعلام قیمت</span>
                <span className="max-sm:hidden">قیمت با استعلام کارشناس</span>
              </span>
            )}
          </div>

          <div className="flex gap-1.5 sm:gap-2">
            <Link
              href={href}
              className={cn(buttonVariants({ variant: "primary", size: "sm" }), "flex-1 px-2 text-xs sm:px-4 sm:text-sm")}
            >
              <span className="sm:hidden">مشاهده</span>
              <span className="max-sm:hidden">مشاهده دستگاه</span>
            </Link>
            <button
              type="button"
              onClick={() => toggle(product.slug)}
              disabled={!inCompare && full}
              aria-pressed={inCompare}
              aria-label={inCompare ? "حذف از مقایسه" : "افزودن به مقایسه"}
              title={!inCompare && full ? "حداکثر ۴ دستگاه قابل مقایسه است" : "مقایسه"}
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-9",
                inCompare && "border-accent bg-accent-soft text-accent",
              )}
            >
              {inCompare ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M9 5v14M15 5v14M4 9h10M10 15h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
