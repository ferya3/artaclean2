"use client";

import { useRouter } from "next/navigation";

import ReadingMorphCard, { type ReadingScene, type ReadingStat } from "@/components/ui/reading-morph-card";

export type CategoryMorphItem = {
  slug: string;
  name: string;
  latin: string;
  blurb: string;
  stats: ReadingStat[];
  scenes: ReadingScene[];
};

const LABELS = {
  card: "کارت دسته",
  previous: "عکس قبلی",
  next: "عکس بعدی",
  scene: (i: number, n: number) => `عکس ${i} از ${n}`,
};

/**
 * دسته‌بندی صفحه اصلی روی موبایل: ردیف کشیدنی از کارت‌های دورو.
 *
 * رو: عکس تمام‌قد دسته با نام و آمار. با لمس: عکس در قابی کوچک‌تر می‌نشیند
 * و کاروسل عکس‌های دسته می‌شود، توضیح و دکمه «مشاهده محصولات» زیرش.
 * ارتفاع ۶۰٪ نسخه اصلی (۳۲۶ به‌جای ۵۴۴ پیکسل) تا یک کارت کل صفحه گوشی را
 * نگیرد. روی رو، نام دسته پایین و درست بالای آمار است و دکمه فقط پشت کارت
 * می‌آید. برای سرعت روی گوشی: فنر تندتر (omega=11)، اندازه تیتر ثابت (متن
 * فارسی هر فریم دوباره چیده نمی‌شود) و بدون blur پشت دکمه و فلش‌ها
 * (globals.css). فشردگی رو و پشت کارت (توضیح دوخطی، دکمه کنار آمار) در
 * globals.css زیر `.cat-morph` است.
 */
export default function CategoryMorphRail({ items }: { items: CategoryMorphItem[] }) {
  const router = useRouter();

  return (
    <div
      data-lenis-prevent-horizontal
      className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-6 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((c) => (
        <div key={c.slug} className="w-[86%] shrink-0 snap-start">
          <ReadingMorphCard
            className="cat-morph"
            title={c.name}
            author={c.latin}
            synopsis={c.blurb}
            stats={c.stats}
            scenes={c.scenes}
            resumeLabel="مشاهده محصولات"
            onResume={() => router.push(`/products/${c.slug}`)}
            width="100%"
            height="326px"
            fontHref={null}
            labels={LABELS}
            loading="lazy"
            titleSize={[21, 21]}
            restTitle="bottom"
            restButton={false}
            omega={11}
          />
        </div>
      ))}
    </div>
  );
}
