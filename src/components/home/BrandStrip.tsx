import Link from "next/link";

import Carousel from "@/components/ui/Carousel";
import type { Brand } from "@/lib/types";

/**
 * نوار برندها: لوگو و زیرش نام در یک برچسب قرصی.
 *
 * بیش از پنج برند روی دسکتاپ کاروسل می‌شود. تا پنج تا یک ردیف وسط‌چین است:
 * کاروسل با سه آیتم، آن‌ها را به یک گوشه می‌چسباند و نیمی از ردیف خالی
 * می‌ماند.
 */
export default function BrandStrip({
  title,
  brands,
}: {
  title: string;
  brands: Brand[];
}) {
  if (brands.length === 0) return null;

  const items = brands.map((brand) => (
    <BrandItem key={brand.slug} brand={brand} />
  ));

  return (
    <section className="shell py-14 lg:py-16">
      <h2 className="mb-10 text-[clamp(1.5rem,2.6vw,2.1rem)] tracking-tight">
        <SplitTitle text={title} />
      </h2>

      {brands.length > 5 ? (
        <Carousel label={title} perView={5} grid="grid-cols-2 sm:grid-cols-3">
          {items}
        </Carousel>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:flex lg:justify-center lg:[&>*]:w-[calc((100%-5rem)/5)]">
          {items}
        </div>
      )}
    </section>
  );
}

function BrandItem({ brand }: { brand: Brand }) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group flex flex-col items-center"
    >
      <div className="grid h-28 w-full place-items-center">
        {brand.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={brand.logo}
            alt={brand.name}
            loading="lazy"
            className="max-h-20 max-w-[78%] object-contain transition-transform duration-500 ease-out-expo group-hover:scale-105"
          />
        ) : (
          // بدون لوگو: نام برند به‌جای لوگو، به خط معمولی سایت (نه خط اعداد).
          <span className="text-[26px] font-black tracking-tight text-ink/65 transition-colors group-hover:text-accent">
            {brand.name}
          </span>
        )}
      </div>
      <span className="mt-5 min-w-[78%] rounded-full bg-surface px-5 py-2.5 text-center text-[13px] font-bold shadow-[0_6px_18px_-8px_rgb(17_24_39/0.3)] ring-1 ring-line transition-colors group-hover:text-accent">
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
