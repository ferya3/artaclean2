"use client";

import { ChevronLeft, ChevronRight, Pointer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import ReadingMorphCard, {
  type ReadingScene,
  type ReadingStat,
} from "@/components/ui/reading-morph-card";
import { cn } from "@/lib/utils";

export type CategoryShowcaseItem = {
  slug: string;
  name: string;
  latin: string;
  blurb: string;
  stats: ReadingStat[];
  /** یک عکس برای هر دسته. */
  scene: ReadingScene;
};

/**
 * نشانه «لمس کن» کنار نام دسته روی عکس: انگشتی که هر چند ثانیه یک بار
 * فشار می‌دهد و موجی از نوک آن پخش می‌شود — تا کاربر بداند با لمس کارت،
 * توضیح دسته و دکمه محصولاتش باز می‌شود. حرکت CSS است (.cs-tap در
 * globals.css)، فقط transform و opacity، و در prefers-reduced-motion ثابت.
 */
const TAP_HINT = (
  <span className="cs-tap">
    <span className="cs-tap-ring" />
    <span className="cs-tap-ring cs-tap-ring-2" />
    <Pointer className="cs-tap-icon" strokeWidth={2} />
  </span>
);

const LABELS = {
  card: "کارت دسته",
  previous: "دسته قبلی",
  next: "دسته بعدی",
  scene: (i: number, n: number) => `دسته ${i} از ${n}`,
};

/**
 * دسته‌بندی صفحه اصلی روی موبایل: یک کادر، نه ردیفی از کارت‌ها.
 *
 * بالای کادر نام دسته‌ها به شکل برچسب‌های کشیدنی است؛ لمس هر برچسب همان
 * دسته را در همان کادر می‌آورد (عکس می‌لغزد، نام و آمار عوض می‌شود). کشیدن
 * انگشت به چپ و راست روی کادر هم دسته بعدی/قبلی را می‌آورد — دو فلش گرد
 * دو طرف کادر همین را نشان می‌دهند و خودشان هم دکمه‌اند. لمس خود کادر
 * پشت کارت را باز می‌کند: توضیح دسته و دکمه «مشاهده محصولات».
 *
 * هر دسته یک عکس دارد، و فقط عکس دسته فعلی و دو همسایه‌اش دانلود می‌شود.
 * فشردگی پشت کارت و حذف blur در globals.css زیر `.cat-morph` است.
 */
export default function CategoryShowcase({
  items,
}: {
  items: CategoryShowcaseItem[];
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const chipsRef = useRef<HTMLDivElement>(null);
  const item = items[index];

  // برچسب فعال همیشه در دید بماند — فقط نوار برچسب‌ها افقی اسکرول می‌شود،
  // نه خود صفحه (scrollIntoView صفحه را هم عمودی جابه‌جا می‌کرد).
  useEffect(() => {
    const bar = chipsRef.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!bar || !chip) return;
    const barBox = bar.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    const offset =
      chipBox.left + chipBox.width / 2 - (barBox.left + barBox.width / 2);
    bar.scrollBy({ left: offset, behavior: "smooth" });
  }, [index]);

  if (!item) return null;

  return (
    <div>
      <div
        ref={chipsRef}
        role="tablist"
        aria-label="دسته‌ها"
        data-lenis-prevent-horizontal
        className="-mx-4 mb-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            data-index={i}
            aria-selected={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors",
              i === index
                ? "border-accent bg-accent text-white shadow-[0_8px_18px_-10px] shadow-accent"
                : "border-line bg-surface text-ink/75",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="relative">
        <ReadingMorphCard
          className="cat-morph"
          title={item.name}
          author={item.latin}
          synopsis={item.blurb}
          stats={item.stats}
          scenes={items.map((c) => c.scene)}
          index={index}
          onIndexChange={setIndex}
          swipe
          resumeLabel="مشاهده محصولات"
          onResume={() => router.push(`/products/${item.slug}`)}
          width="100%"
          height="408px"
          fontHref={null}
          labels={LABELS}
          loading="lazy"
          titleSize={[18, 18]}
          restTitle="bottom"
          restButton={false}
          restHint={TAP_HINT}
          omega={11}
        />
        {/*
        فلش‌ها بعد از کارت‌اند تا CSS با «~» پنهانشان کند وقتی کارت باز است
        (data-open) — پشت کارت فلش‌های خودش را دارد. راست‌به‌چپ: دسته بعدی از
        چپ می‌آید، پس فلش چپ «بعدی» است.
      */}
        <div className="cs-arrows pointer-events-none absolute inset-x-0 top-[38%] flex justify-between px-3 transition-opacity duration-300">
          <button
            type="button"
            aria-label="دسته قبلی"
            onClick={() =>
              setIndex((i) => (i - 1 + items.length) % items.length)
            }
            className="pointer-events-auto grid size-10 place-items-center rounded-full border border-white/35 bg-black/35 text-white shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="دسته بعدی"
            onClick={() => setIndex((i) => (i + 1) % items.length)}
            className="cs-next pointer-events-auto grid size-10 place-items-center rounded-full border border-white/35 bg-black/35 text-white shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
