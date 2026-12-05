import Link from "next/link";

import MobileHeroFrame from "@/components/home/MobileHeroFrame";
import ProductVisual from "@/components/ui/ProductVisual";
import { HERO_STOCK } from "@/lib/category-stock";

/** گیف شفاف ۱×۱: منبع <picture> برای عرضی که این بنر در آن پنهان است. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
import { buttonVariants } from "@/components/ui/button";
import { srcSetFor } from "@/lib/responsive";
import type { HomeSettings } from "@/lib/site";
import { cn } from "@/lib/utils";

type Banner = Pick<
  HomeSettings,
  | "heroEyebrow"
  | "heroTitleTop"
  | "heroTitleAccent"
  | "heroLead"
  | "heroPrimaryLabel"
  | "heroPrimaryHref"
  | "heroSecondaryLabel"
  | "heroSecondaryHref"
  | "stats"
  | "heroImage"
  | "heroImageMobile"
  | "heroImageMobile2"
  | "heroImageMobile3"
  | "heroLink"
  | "heroOverlay"
>;

/**
 * بنر صفحه اصلی.
 *
 * موبایل و دسکتاپ دو بنر جدا دارند (فقط یکی در هر عرض دیده می‌شود):
 * بنر دسکتاپ روی گوشی یا خیلی بلند می‌شد یا متنش جا نمی‌شد. نسخه موبایل
 * در MobileHero است.
 *
 * دسکتاپ، سه حالت، همه از پنل:
 *   ۱) بدون عکس — بنری از متن‌ها و تصویر برداری دستگاه؛ سایت تازه‌نصب هم
 *      بنر کامل دارد.
 *   ۲) عکس + متن روی آن — عکس محیطی، متن و دکمه‌ها روی سمت شروع.
 *   ۳) عکس بدون متن — وقتی متن را داخل خود عکس طراحی کرده‌اید؛ کل بنر لینک
 *      می‌شود و تیتر فقط برای موتور جستجو و صفحه‌خوان می‌ماند.
 */
export default function HeroBanner({ banner }: { banner: Banner }) {
  return (
    <>
      <MobileHero banner={banner} />
      <div className="max-sm:hidden">
        <DesktopHero banner={banner} />
      </div>
    </>
  );
}

/**
 * بنر موبایل: قاب ۸ به ۵ (حدود ۲۲۴ پیکسل روی گوشی)، تیتر و یک دکمه.
 *
 * همیشه سه عکس که پشت سر هم عوض می‌شوند: اول عکس‌های «عکس ۱/۲/۳ بنر
 * موبایل» از پنل، بعد عکس دسکتاپ، و جای خالی با عکس‌های پیش‌فرض سایت
 * (HERO_STOCK) پر می‌شود. سایه تیره سمت متن، تیتر سفید را روی هر عکسی
 * خوانا نگه می‌دارد.
 *
 * «متن روی بنر» خاموش باشد (متن داخل خود عکس‌هاست): بدون تیتر و سایه، و
 * کل قاب لینک می‌شود و فقط عکس‌های خود مدیر می‌آیند — عکس پیش‌فرض بی‌متن
 * کنار بنرهای متن‌دار او معنا ندارد. عکس‌ها را ۱۲۰۰×۷۵۰ بگذارید تا بریده
 * نشوند.
 */
function MobileHero({ banner }: { banner: Banner }) {
  const title = `${banner.heroTitleTop} ${banner.heroTitleAccent}`;
  const mobile = [banner.heroImageMobile, banner.heroImageMobile2, banner.heroImageMobile3].filter(Boolean);
  // همیشه سه عکس: عکس‌های مدیر (موبایل، بعد دسکتاپ) و بعد پیش‌فرض‌ها.
  const images = [...new Set([...mobile, banner.heroImage, ...HERO_STOCK].filter(Boolean))].slice(0, 3);

  // بدون متن (پیش‌فرض): فقط عکس‌ها؛ تیتر فقط برای موتور جستجو و صفحه‌خوان.
  if (!banner.heroOverlay) {
    return (
      <section className="px-3 pt-3 sm:hidden">
        <h1 className="sr-only">{title}</h1>
        <MobileHeroFrame images={images} alt={title} link={banner.heroLink || undefined} />
      </section>
    );
  }

  return (
    <section className="px-3 pt-3 sm:hidden">
      <MobileHeroFrame images={images} alt={title}>
        {/* سایه از سمت متن: تیتر سفید روی عکس روشن هم خوانا بماند. */}
        <span
          className="absolute inset-0 -z-10 from-black/75 via-black/45 to-black/5 ltr:bg-linear-to-r rtl:bg-linear-to-l"
          aria-hidden
        />

        <div className="flex h-full max-w-[68%] flex-col justify-center px-5">
          {banner.heroEyebrow && (
            <p className="mb-1.5 truncate text-[10.5px] font-bold text-white/70">{banner.heroEyebrow}</p>
          )}
          <h1 className="text-[1.15rem] font-black leading-[1.45] text-white">
            <span className="block">{banner.heroTitleTop}</span>
            <span className="block text-[#8fbcff]">{banner.heroTitleAccent}</span>
          </h1>
          <Link
            href={banner.heroPrimaryHref}
            className={cn(buttonVariants({ variant: "accent" }), "mt-3.5 w-fit rounded-full px-4 py-2 text-[12.5px]")}
          >
            {banner.heroPrimaryLabel}
          </Link>
        </div>
      </MobileHeroFrame>
    </section>
  );
}

function DesktopHero({ banner }: { banner: Banner }) {
  if (!banner.heroImage) {
    if (banner.heroOverlay) return <DrawnBanner banner={banner} />;
    // بدون متن و بدون عکس مدیر: عکس پیش‌فرض در قاب عریض — بنر متنی نه.
    return (
      <section className="px-4 pt-4">
        <h1 className="sr-only">
          {banner.heroTitleTop} {banner.heroTitleAccent}
        </h1>
        <picture>
          <source media="(max-width: 639px)" srcSet={BLANK} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_STOCK[0]}
            srcSet={srcSetFor(HERO_STOCK[0])}
            sizes="calc(100vw - 32px)"
            alt=""
            fetchPriority="high"
            className="block aspect-[16/9] w-full rounded-2xl object-cover lg:aspect-[12/5]"
          />
        </picture>
      </section>
    );
  }

  // بنر طراحی‌شده (بدون متن روی آن) با ارتفاع خود عکس نشان داده می‌شود —
  // متنش داخل عکس است و نباید بریده شود. ولی عکس محیطی زیر متن معمولاً ۴:۳
  // یا ۳:۲ است و با ارتفاع خودش، بنری هزارپیکسلی می‌شد؛ پس در حالت متن‌دار
  // در قاب عریض ثابت بریده می‌شود.
  // بنر دسکتاپ روی گوشی display:none است؛ منبع خالیِ <picture> نمی‌گذارد
  // گوشی عکس بزرگ دسکتاپ را بی‌دلیل دانلود کند.
  const picture = (
    <picture>
      <source media="(max-width: 639px)" srcSet={BLANK} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={banner.heroImage}
        srcSet={srcSetFor(banner.heroImage, 2400)}
        sizes="calc(100vw - 32px)"
        alt={banner.heroOverlay ? "" : `${banner.heroTitleTop} ${banner.heroTitleAccent}`}
        fetchPriority="high"
        className={
          banner.heroOverlay ? "block aspect-[16/9] w-full object-cover lg:aspect-[12/5]" : "block h-auto w-full"
        }
      />
    </picture>
  );

  if (!banner.heroOverlay) {
    return (
      <section className="px-4 pt-4">
        <h1 className="sr-only">
          {banner.heroTitleTop} {banner.heroTitleAccent}
        </h1>
        {banner.heroLink ? (
          <Link href={banner.heroLink} className="block overflow-hidden rounded-2xl">
            {picture}
          </Link>
        ) : (
          <div className="overflow-hidden rounded-2xl">{picture}</div>
        )}
      </section>
    );
  }

  return (
    <section className="px-4 pt-4">
      <div className="relative">
        <div className="overflow-hidden rounded-2xl">{picture}</div>

        {/* تبلت: متن زیر عکس؛ lg به بالا روی آن. یک بلوک، نه دو نسخه — دو
            نسخه یعنی دو <h1> برای موتور جستجو. */}
        <div className="from-white/95 via-white/70 to-transparent px-2 pt-6 lg:absolute lg:inset-0 lg:flex lg:items-center lg:rounded-2xl lg:px-14 lg:pt-0 lg:ltr:bg-linear-to-r lg:rtl:bg-linear-to-l">
          <BannerText banner={banner} />
        </div>
      </div>
    </section>
  );
}

function BannerText({ banner, stats = false }: { banner: Banner; stats?: boolean }) {
  return (
    <div className="max-w-xl">
      {banner.heroEyebrow && (
        <p className="eyebrow-accent flex items-center gap-3">
          <span className="h-px w-10 bg-accent" aria-hidden />
          {banner.heroEyebrow}
        </p>
      )}
      <h1 className="mt-3 text-[clamp(1.75rem,4.2vw,3.4rem)] font-black leading-[1.2] tracking-tight text-deep lg:mt-5 lg:leading-[1.15]">
        <span className="block">{banner.heroTitleTop}</span>
        <span className="gradient-text block">{banner.heroTitleAccent}</span>
      </h1>
      {banner.heroLead && (
        <p className="mt-3 max-w-lg text-[15px] leading-7 text-ink/70 lg:mt-5 lg:text-[17px] lg:leading-8">
          {banner.heroLead}
        </p>
      )}

      {/* موبایل: دو دکمه کنار هم، نه دو نوار تمام‌عرض زیر هم. */}
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3 lg:mt-8">
        <Link
          href={banner.heroPrimaryHref}
          className={cn(
            buttonVariants({ variant: "accent" }),
            "rounded-full px-3 py-3 text-[13px] sm:px-7 sm:py-3.5 sm:text-[15px]",
          )}
        >
          {banner.heroPrimaryLabel}
        </Link>
        <Link
          href={banner.heroSecondaryHref}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "rounded-full bg-surface/80 px-3 py-3 text-[13px] backdrop-blur sm:px-7 sm:py-3.5 sm:text-[15px]",
          )}
        >
          {banner.heroSecondaryLabel}
        </Link>
      </div>

      {stats && banner.stats.length > 0 && (
        <dl className="mt-6 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5 lg:mt-10 lg:gap-6 lg:pt-6">
          {banner.stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xl font-black text-deep sm:text-3xl">{stat.value}</dt>
              <dd className="mt-1 text-xs leading-5 text-muted">{stat.label}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** بنر بدون عکس — تا مدیر عکس بگذارد، صفحه اصلی خالی یا شکسته به نظر نرسد. */
function DrawnBanner({ banner }: { banner: Banner }) {
  return (
    <section className="px-4 pt-4">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-bl from-accent-soft via-surface to-canvas">
        <div className="absolute inset-0 blueprint-light opacity-70" aria-hidden />
        <div
          className="glow -top-24 end-[12%] h-96 w-96 opacity-25"
          style={{ background: "var(--color-accent)" }}
          aria-hidden
        />

        <div className="relative grid items-center gap-6 px-5 py-7 sm:px-10 sm:py-10 lg:grid-cols-2 lg:px-14 lg:py-14">
          <BannerText banner={banner} stats />
          <ProductVisual
            kind="floor-scrubbers"
            variant="ride-on"
            brush="cylindrical"
            scale={1.12}
            ratio="aspect-[4/3]"
            label={banner.heroTitleTop}
            className="hidden rounded-2xl lg:block"
          />
        </div>
      </div>
    </section>
  );
}
