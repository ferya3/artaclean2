import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ProductCard from "@/components/product/ProductCard";
import CategoryBrowser from "@/components/catalog/CategoryBrowser";
import { Breadcrumbs, PageHeader } from "@/components/ui/Primitives";
import {
  getArticle,
  getBrands,
  getCategories,
  getCategory,
  productsByCategory,
  toCardData,
} from "@/lib/content";
import { fa } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { brandsEnabled } from "@/lib/site";

type Params = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) return {};
  return {
    title: cat.name,
    description: cat.blurb,
    alternates: { canonical: `/products/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const found = getCategory(category);
  if (!found) notFound();
  // بخش برندها خاموش: فیلتر برند هم نیست.
  const brandsOn = brandsEnabled();
  const cat = brandsOn ? found : { ...found, filters: found.filters.filter((f) => f !== "brand") };

  const items = productsByCategory(cat.slug).map(toCardData);
  const guide = cat.buyingGuide ? getArticle(cat.buyingGuide) : undefined;
  const brands = brandsOn ? getBrands().map((b) => ({ slug: b.slug, name: b.name })) : [];

  return (
    <>
      <PageHeader eyebrow={cat.latin} title={cat.name} lead={cat.blurb}>
        <div className="flex flex-wrap gap-3">
          {guide && (
            <Link href={`/knowledge/${guide.slug}`} className={buttonVariants({ variant: "outline" })}>
              راهنمای خرید {cat.name}
            </Link>
          )}
          <Link href="/advisor" className={buttonVariants({ variant: "accent" })}>
            پیشنهاد بر اساس شرایط سایت من
          </Link>
        </div>
      </PageHeader>

      <div className="shell py-6">
        <Breadcrumbs
          trail={[
            { label: "خانه", href: "/" },
            { label: "محصولات", href: "/products" },
            { label: cat.name },
          ]}
        />
      </div>

      <div className="shell pb-16">
        {/* کارت‌ها h3 دارند؛ بدون h2 بین آن‌ها و h1، ترتیب عنوان‌ها می‌شکست. */}
        <h2 className="sr-only">مدل‌های {cat.name}</h2>
        {/*
          fallback همان گرید محصولات است، از سرور: فیلترها از URL خوانده
          می‌شوند (useSearchParams) و تا hydration فقط fallback در HTML است.
          قبلاً یک خط «در حال بارگذاری» بود و با رسیدن محصولات، فوتر پایین
          می‌پرید (CLS در PageSpeed).
        */}
        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="hidden lg:col-span-3 lg:block" />
              <div className="lg:col-span-9">
                <div className="mb-5 flex min-h-10 items-center">
                  <p className="text-sm text-muted">
                    <span className="num font-semibold text-ink">{fa(items.length)}</span> دستگاه
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {items.map((p) => (
                    <ProductCard key={p.slug} product={p} />
                  ))}
                </div>
              </div>
            </div>
          }
        >
          <CategoryBrowser category={cat} items={items} brands={brands} />
        </Suspense>
      </div>
    </>
  );
}
