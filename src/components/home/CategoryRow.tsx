import Link from "next/link";

import ProductTile from "@/components/product/ProductTile";
import ProductVisual from "@/components/ui/ProductVisual";
import type { Category, ProductCardData } from "@/lib/types";

/**
 * ردیف یک دسته در صفحه اصلی: کاشی بزرگ دسته + نوار محصولاتش.
 *
 * دسکتاپ: کاشی یک‌چهارم عرض و پنج محصول کنارش در یک قاب.
 * موبایل: کاشی بالا و محصولات زیرش در یک نوار افقی که با انگشت کشیده
 * می‌شود — پنج کارت روی هم، ردیف را از یک «مرور» به یک لیست بلند تبدیل
 * می‌کرد.
 */
export default function CategoryRow({
  category,
  products,
  brandNames,
}: {
  category: Category;
  products: ProductCardData[];
  brandNames: Record<string, string>;
}) {
  const href = `/products/${category.slug}`;

  return (
    <section
      aria-label={category.name}
      className="overflow-hidden rounded-xl2 border border-line bg-surface p-1.5"
    >
      <div className="grid gap-1.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)]">
        <Link
          href={href}
          className="group relative isolate flex min-h-56 overflow-hidden rounded-xl lg:min-h-0"
        >
          {category.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 -z-10 bg-linear-to-br from-deep-2 to-deep">
              <ProductVisual
                kind={category.slug}
                tone="deep"
                ratio="h-full"
                label={category.name}
                className="opacity-90 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
              />
            </div>
          )}

          {/* سایه بالا برای خوانایی عنوان، سایه پایین برای دکمه — روی هر عکسی. */}
          <span
            className="absolute inset-0 -z-10 bg-linear-to-b from-black/55 via-black/5 to-black/35"
            aria-hidden
          />

          <div className="flex w-full flex-col justify-between p-6">
            <h2 className="text-[clamp(1.4rem,2vw,1.85rem)] font-extrabold leading-tight text-white drop-shadow-sm">
              {category.name}
            </h2>
            <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px] shadow-accent transition-colors group-hover:bg-accent-2">
              مشاهده همه
              <span aria-hidden>←</span>
            </span>
          </div>
        </Link>

        <ul
          className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto [scrollbar-width:none] lg:grid lg:snap-none lg:grid-cols-5 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
          data-lenis-prevent-horizontal
        >
          {products.map((p) => (
            <li key={p.slug} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
              <ProductTile product={p} brandName={brandNames[p.brand]} />
            </li>
          ))}

          {/* کمتر از پنج محصول: جای خالی ردیف دسکتاپ با یک کارت «همه مدل‌ها»
              پر می‌شود، نه نیم‌ردیف سفید. روی موبایل نوار افقی است و جای خالی
              ندارد. */}
          {products.length < 5 && (
            <li
              className="hidden lg:block"
              style={{ gridColumn: `span ${5 - products.length}` }}
            >
              <Link
                href={href}
                className="group flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-canvas/40 p-6 text-center transition-colors hover:border-accent hover:bg-accent-soft"
              >
                <span className="text-[15px] font-bold">همه مدل‌های {category.name}</span>
                <span className="text-[13px] text-muted">فیلتر، مقایسه و استعلام قیمت</span>
                <span className="mt-2 grid size-11 place-items-center rounded-full bg-surface text-accent shadow-card transition-colors group-hover:bg-accent group-hover:text-white">
                  <span aria-hidden>←</span>
                </span>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
