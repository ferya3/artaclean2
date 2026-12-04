import Link from "next/link";

import Carousel from "@/components/ui/Carousel";
import type { Brand } from "@/lib/types";

/**
 * نوار برندها: لوگو و زیرش نام در یک برچسب قرصی.
 *
 * موبایل: ردیف کشیدنی. دسکتاپ: بیش از پنج برند کاروسل؛ تا پنج تا وسط‌چین —
 * سه آیتم در کاروسل به یک گوشه می‌چسبید و نیمی از ردیف خالی می‌ماند.
 */
export default function BrandStrip({
  title,
  brands,
}: {
  title: string;
  brands: Brand[];
}) {
  if (brands.length === 0) return null;

  return (
    <section className="shell py-8 lg:py-16">
      <h2 className="mb-5 text-[clamp(1.35rem,2.6vw,2.1rem)] tracking-tight lg:mb-10">
        <SplitTitle text={title} />
      </h2>

      <Carousel
        label={title}
        perView={5}
        item="[&>*]:w-[30%] sm:[&>*]:w-[22%]"
        trackClassName={brands.length <= 5 ? "lg:justify-center" : undefined}
      >
        {brands.map((brand) => (
          <BrandItem key={brand.slug} brand={brand} />
        ))}
      </Carousel>
    </section>
  );
}

function BrandItem({ brand }: { brand: Brand }) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group flex flex-col items-center pb-2"
    >
      <div className="grid h-16 w-full place-items-center lg:h-28">
        {brand.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={brand.logo}
            alt={brand.name}
            loading="lazy"
            className="max-h-12 max-w-[85%] object-contain lg:max-h-20 lg:max-w-[78%] transition-transform duration-500 ease-out-expo group-hover:scale-105"
          />
        ) : (
          // بدون لوگو: نام برند به‌جای لوگو، به خط معمولی سایت (نه خط اعداد).
          <span className="text-lg font-black tracking-tight text-ink/65 lg:text-[26px] transition-colors group-hover:text-accent">
            {brand.name}
          </span>
        )}
      </div>
      <span className="mt-3 w-full truncate rounded-full bg-surface px-3 py-2 text-center text-xs font-bold lg:mt-5 lg:w-auto lg:min-w-[78%] lg:px-5 lg:py-2.5 lg:text-[13px] shadow-[0_6px_18px_-8px_rgb(17_24_39/0.3)] ring-1 ring-line transition-colors group-hover:text-accent">
        {brand.name}
      </span>
    </Link>
  );
}

/**
 * عنوان دووزنی، مثل نمونه («Browse our» پررنگ، «brands» نازک): همه کلمات
 * جز آخری پررنگ. عنوان تک‌کلمه‌ای کامل پررنگ می‌ماند.
 */
export function SplitTitle({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <span className="font-extrabold">{text}</span>;
  const last = words.pop();
  return (
    <>
      <span className="font-extrabold">{words.join(" ")}</span>{" "}
      <span className="font-normal text-ink/80">{last}</span>
    </>
  );
}
