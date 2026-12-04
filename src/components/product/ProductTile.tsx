import Link from "next/link";

import ProductVisual from "@/components/ui/ProductVisual";
import { toman } from "@/lib/format";
import { visualScale } from "@/lib/scale";
import type { ProductCardData } from "@/lib/types";

/**
 * کاشی فشرده محصول — برای ردیف‌های صفحه اصلی.
 *
 * کارت کامل (ProductCard) با KPI و نوار نسبت برای صفحه دسته است، جایی که
 * خریدار مقایسه می‌کند. اینجا کاربر فقط مرور می‌کند: عکس، برند، نام و قیمت.
 * چاهک سفید روی زمینه خاکستری، تا عکس بریده‌شده محصول کامل و بدون برش دیده
 * شود.
 */
export default function ProductTile({
  product,
  brandName,
}: {
  product: ProductCardData;
  brandName?: string;
}) {
  const href = `/products/${product.category}/${product.slug}`;

  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-xl bg-canvas p-2 sm:p-3 transition-[background-color,box-shadow] duration-300 hover:bg-surface hover:shadow-card"
    >
      <div className="overflow-hidden rounded-lg bg-surface">
        <ProductVisual
          kind={product.category}
          variant={product.facets.machineType}
          brush={product.facets.brushType}
          scale={visualScale(product.facets.areaMax)}
          src={product.image}
          fit="contain"
          label={product.model || product.name}
          ratio="aspect-square"
          className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-2.5 sm:pt-3.5">
        {brandName && <p className="text-[11px] text-muted sm:text-[13px]">{brandName}</p>}
        <h3 className="mt-0.5 line-clamp-2 text-[13px] font-bold leading-5 transition-colors group-hover:text-accent sm:mt-1 sm:text-[15px] sm:leading-6">
          {product.name}
        </h3>
        <p className="mt-auto pt-2 sm:pt-3">
          {product.priceMode === "listed" && product.price ? (
            <span className="text-[13px] font-extrabold sm:text-[15px]">{toman(product.price)}</span>
          ) : (
            <span className="text-xs font-semibold text-accent sm:text-[13px]">استعلام قیمت</span>
          )}
        </p>
      </div>
    </Link>
  );
}
