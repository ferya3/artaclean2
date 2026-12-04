import HighlightIcon from "@/components/ui/HighlightIcon";
import type { HomeSettings } from "@/lib/site";

/**
 * نوار مزایا زیر بنر.
 *
 * موبایل: گرید ۲×۲ فقط با آیکون و عنوان — چهار ردیف تمام‌عرض با توضیح،
 * به‌تنهایی یک صفحه گوشی بود. از sm توضیح هم می‌آید و از lg چهار ستون با
 * خط جداکننده.
 */
export default function Highlights({ items }: { items: HomeSettings["highlights"] }) {
  if (items.length === 0) return null;

  return (
    <section aria-label="مزایا" className="mt-3 border-y border-line bg-canvas sm:mt-4">
      <ul className="shell grid grid-cols-2 gap-x-3 gap-y-4 py-5 lg:grid-cols-4 lg:gap-y-5 lg:divide-x lg:divide-line lg:py-6">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-2.5 sm:items-start sm:gap-3.5 lg:px-6 lg:first:ps-0 lg:last:pe-0"
          >
            <HighlightIcon
              name={item.icon}
              className="size-7 shrink-0 text-deep-2 sm:mt-0.5 sm:size-9"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-bold leading-5 text-ink/85 sm:text-[13.5px]">{item.title}</p>
              <p className="mt-1 hidden text-[13px] leading-6 text-muted sm:block">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
