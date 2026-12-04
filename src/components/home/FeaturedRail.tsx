import Link from "next/link";

import ProductVisual from "@/components/ui/ProductVisual";
import { specValue } from "@/lib/format";
import { visualScale } from "@/lib/scale";
import type { ProductCardData } from "@/lib/types";

/**
 * محصولات منتخب روی موبایل: ردیف کارت‌های بلند که از لبه صفحه بیرون می‌زند.
 *
 * همان الگوی کاروسل کیان‌بهساز: کارت عمودی ۳ به ۴ با عرض ۷۸٪ صفحه، عکس تمام‌قد
 * با سایه پایین، شماره بالا، دسته و نام و مهم‌ترین مشخصه پایین. کارت بعدی از
 * لبه پیداست تا معلوم باشد ردیف ادامه دارد. فقط اسکرول بومی با scroll-snap —
 * بدون جاوااسکریپت. محصول بدون عکس، تصویر برداری دستگاه روی زمینه تیره.
 */
export default function FeaturedRail({
  products,
  categoryNames,
}: {
  products: ProductCardData[];
  categoryNames: Record<string, string>;
}) {
  if (products.length === 0) return null;

  return (
    <div
      data-lenis-prevent-horizontal
      className="-mx-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max snap-x snap-mandatory gap-3 px-4">
        {products.map((p, i) => {
          const spec = p.kpis[0];
          return (
            <li key={p.slug} className="w-[78vw] shrink-0 snap-start">
              <Link
                href={`/products/${p.category}/${p.slug}`}
                className="relative isolate block aspect-3/4 overflow-hidden rounded-2xl bg-deep"
              >
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 -z-10 h-full w-full object-cover"
                  />
                ) : (
                  <ProductVisual
                    kind={p.category}
                    variant={p.facets.machineType}
                    brush={p.facets.brushType}
                    scale={visualScale(p.facets.areaMax)}
                    tone="deep"
                    ratio="h-full"
                    label={p.model || p.name}
                    className="absolute! inset-x-0 top-0 -z-10 h-[72%]!"
                  />
                )}

                <span
                  className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/35 to-transparent"
                  aria-hidden
                />

                <span className="num absolute start-4 top-4 text-xs font-bold text-white/60">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  {categoryNames[p.category] && (
                    <p className="text-[11px] font-bold text-[#8fbcff]">{categoryNames[p.category]}</p>
                  )}
                  <h3 className="mt-1.5 text-lg font-bold leading-7 text-white">{p.name}</h3>

                  {spec && (
                    <p className="mt-3 flex items-baseline gap-2 border-t border-white/15 pt-3">
                      <span dir="ltr" className={spec.text ? "text-[15px] text-white" : "num text-[15px] text-white"}>
                        {specValue(spec)}
                      </span>
                      <span className="text-xs text-white/55">{spec.label}</span>
                    </p>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
