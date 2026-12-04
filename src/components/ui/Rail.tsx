import { cn } from "@/lib/utils";

/**
 * فهرست موبایل‌اول، بدون جاوااسکریپت: زیر lg نوار افقی کشیدنی، از lg گرید.
 *
 * برای بخش‌هایی که روی دسکتاپ گرید ثابت‌اند (راهکارها، پروژه‌ها، مقالات)
 * ولی روی گوشی، شش کارت زیر هم یعنی چند صفحه اسکرول برای یک بخش. کارت بعدی
 * از لبه پیداست تا معلوم باشد ردیف ادامه دارد. برای کاروسل دسکتاپ (دکمه
 * قبلی/بعدی) از Carousel استفاده کنید.
 *
 * `item` و `desktop` کلاس کامل‌اند (`[&>*]:w-[80%]`، `lg:grid-cols-3`) چون
 * Tailwind فقط کلاسی را می‌سازد که عیناً در کد نوشته شده باشد.
 */
export default function Rail({
  item = "[&>*]:w-[80%] sm:[&>*]:w-[45%]",
  desktop = "lg:grid-cols-3",
  className,
  children,
}: {
  item?: string;
  desktop?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-lenis-prevent-horizontal
      className={cn(
        "flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain sm:gap-4",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "[&>*]:shrink-0 [&>*]:snap-start",
        // تا لبه صفحه؛ حاشیه‌ها همان حاشیه‌های shell.
        "-mx-4 scroll-px-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6",
        item,
        "lg:mx-0 lg:grid lg:gap-5 lg:overflow-visible lg:px-0 lg:[&>*]:w-auto",
        desktop,
        className,
      )}
    >
      {children}
    </div>
  );
}
