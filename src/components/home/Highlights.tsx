import HighlightIcon from "@/components/ui/HighlightIcon";
import type { HomeSettings } from "@/lib/site";

/** نوار مزایا زیر بنر — چهار ستون، با خط جداکننده بین ستون‌ها. */
export default function Highlights({ items }: { items: HomeSettings["highlights"] }) {
  if (items.length === 0) return null;

  return (
    <section aria-label="مزایا" className="mt-4 border-y border-line bg-canvas">
      <ul className="shell grid grid-cols-1 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-3.5 lg:px-6 lg:first:ps-0 lg:last:pe-0">
            <HighlightIcon name={item.icon} className="mt-0.5 size-9 shrink-0 text-deep-2" />
            <div>
              <p className="text-[13.5px] font-bold text-ink/85">{item.title}</p>
              <p className="mt-1 text-[13px] leading-6 text-muted">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
