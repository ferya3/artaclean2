"use client";

import { ChevronDown, ClipboardList, GitCompareArrows, Mail, Menu, Phone, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCompare } from "@/store/compare";
import SearchDialog from "@/components/layout/SearchDialog";
import type { MegaGroup, MegaKey, NavLink, SiteNav } from "@/lib/nav";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** آنچه هدر از تنظیمات سایت لازم دارد — نه بیشتر. */
export interface HeaderSite {
  logo: string;
  brandName: string;
  brandLatin: string;
  brandShort: string;
  phone: string;
  phoneDisplay: string;
  email: string;
  topbar: string;
}

const megaMeta: Record<MegaKey, { heading: string; allHref: string; allLabel: string }> = {
  products: { heading: "تجهیزات نظافت صنعتی", allHref: "/products", allLabel: "مشاهده همه تجهیزات" },
  solutions: { heading: "راهکار بر اساس صنعت", allHref: "/solutions", allLabel: "مشاهده همه راهکارها" },
  services: { heading: "خدمات پیش و پس از فروش", allHref: "/services", allLabel: "مشاهده همه خدمات" },
};

/**
 * هدر سه‌طبقه، به سبک فروشگاه‌های تجهیزات:
 *
 *   ۱) نوار سرمه‌ای باریک — پیام کوتاه، تلفن و ایمیل
 *   ۲) ردیف سفید — جستجو، لوگوی وسط، مقایسه و درخواست پیش‌فاکتور
 *   ۳) ردیف منو — آیتم‌های قرصی‌شکل، آیتم فعال آبی
 *
 * سه طبقه عمداً هم‌سطح‌اند (fragment) نه داخل یک <header>: ردیف منو روی
 * دسکتاپ sticky است، و sticky فقط تا انتهای والدش می‌چسبد. اگر داخل یک
 * ظرف هم‌قد خودش بود، با اسکرول همراه همان ظرف کنار می‌رفت. حالا والدش کل
 * صفحه است و تا پایین می‌ماند. وقتی چسبید، لوگوی کوچک و دکمه پیش‌فاکتور در
 * دو سرش ظاهر می‌شوند تا ردیف بالایی که رفته، چیزی کم نگذاشته باشد.
 *
 * روی موبایل ردیف منو نیست (منوی کشویی جایش را می‌گیرد) و به‌جایش ردیف
 * لوگو sticky است.
 */
export default function Header({ nav, site }: { nav: SiteNav; site: HeaderSite }) {
  const [open, setOpen] = useState<MegaKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const { items } = useCompare();

  useEffect(() => {
    const onScroll = () => {
      const top = navRef.current?.getBoundingClientRect().top;
      setStuck(top !== undefined && top <= 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  // «/» پیشوند همه مسیرهاست؛ خانه فقط وقتی فعال است که دقیقاً روی خانه باشیم.
  const isActive = (item: NavLink) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

  return (
    <>
      {/* ───────────────────────── ۱. نوار سرمه‌ای */}
      <div className="bg-deep-2 text-white/85">
        <div className="shell flex h-9 items-center justify-between gap-4 text-[12.5px]">
          <p className="truncate">{site.topbar}</p>
          <div className="flex shrink-0 items-center gap-5">
            <Link href="/spare-parts" className="hidden transition-colors hover:text-white md:inline">
              استعلام قطعه یدکی
            </Link>
            <a
              href={`tel:${site.phone}`}
              className="num hidden items-center gap-1.5 transition-colors hover:text-white sm:flex"
              dir="ltr"
            >
              <Phone className="size-3.5" aria-hidden />
              {site.phoneDisplay}
            </a>
            {site.email && (
              <a
                href={`mailto:${site.email}`}
                className="hidden items-center gap-1.5 transition-colors hover:text-white lg:flex"
                dir="ltr"
              >
                <Mail className="size-3.5" aria-hidden />
                {site.email}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ───────────────────────── ۲. ردیف لوگو */}
      <div className="z-40 border-b border-line bg-surface max-lg:sticky max-lg:top-0">
        <div className="shell grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[104px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="-ms-2 rounded-lg p-2 text-ink transition-colors hover:bg-canvas lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2.5 rounded-xl p-2 text-[15px] font-semibold text-ink transition-colors hover:text-accent lg:-ms-2"
              aria-label="جستجو"
            >
              <Search className="size-6" strokeWidth={2} aria-hidden />
              <span className="hidden lg:inline">جستجو</span>
            </button>
          </div>

          {/* نام لینک همان متن لوگوست؛ aria-label جدا با متن دیده‌شده نمی‌خواند. */}
          <Link href="/" className="justify-self-center">
            <Logo site={site} size="lg" />
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-3">
            <Link
              href="/compare"
              className="relative flex items-center gap-2.5 rounded-xl p-2 text-[15px] font-semibold text-ink transition-colors hover:text-accent"
            >
              <GitCompareArrows className="size-6" strokeWidth={1.8} aria-hidden />
              {/* روی گوشی فقط آیکون دیده می‌شود؛ نام برای صفحه‌خوان می‌ماند. */}
              <span className="max-lg:sr-only">مقایسه</span>
              {items.length > 0 && (
                <span className="absolute -top-0.5 start-6 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  <span className="num">{items.length}</span>
                </span>
              )}
            </Link>
            <Link
              href="/quote"
              className="flex items-center gap-2.5 rounded-xl p-2 text-[15px] font-semibold text-ink transition-colors hover:text-accent"
            >
              <ClipboardList className="size-6" strokeWidth={1.8} aria-hidden />
              <span className="max-lg:sr-only">درخواست پیش‌فاکتور</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ───────────────────────── ۳. ردیف منو (فقط دسکتاپ) */}
      <div
        ref={navRef}
        className={cn(
          "sticky top-0 z-40 hidden bg-surface/95 backdrop-blur-md transition-shadow duration-300 lg:block",
          stuck ? "border-b border-line shadow-[0_12px_30px_-24px_rgb(17_24_39/0.45)]" : "",
        )}
      >
        <div className="shell flex h-[72px] items-center gap-4">
          {/* لوگوی کوچک — فقط وقتی ردیف بالا از دید رفته */}
          <Link
            href="/"
            aria-hidden={!stuck}
            tabIndex={stuck ? undefined : -1}
            className={cn(
              "shrink-0 overflow-hidden transition-all duration-300",
              stuck ? "me-3 max-w-48 opacity-100" : "max-w-0 opacity-0",
            )}
          >
            <Logo site={site} size="sm" />
          </Link>

          <nav className="flex flex-1 items-center gap-1.5" aria-label="منوی اصلی">
            {nav.primary.map((item) => {
              const active = isActive(item);
              const expanded = item.mega !== null && open === item.mega;
              return (
                <div
                  key={item.href}
                  onMouseEnter={() => {
                    cancelClose();
                    setOpen(item.mega);
                  }}
                  onMouseLeave={scheduleClose}
                >
                  <Link
                    href={item.href}
                    aria-expanded={item.mega ? expanded : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-1.5 rounded-full px-5 text-[15px] font-bold transition-colors duration-200",
                      active
                        ? "bg-accent text-white shadow-[0_8px_20px_-10px] shadow-accent/70"
                        : expanded
                          ? "bg-canvas text-ink"
                          : "text-ink hover:bg-canvas",
                    )}
                  >
                    {item.label}
                    {item.mega && (
                      <ChevronDown
                        className={cn(
                          "size-4 transition-transform duration-300",
                          expanded && "rotate-180",
                        )}
                        strokeWidth={2.6}
                        aria-hidden
                      />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          <Link
            href="/quote"
            aria-hidden={!stuck}
            tabIndex={stuck ? undefined : -1}
            className={cn(
              buttonVariants({ variant: "accent", size: "sm" }),
              "shrink-0 transition-all duration-300",
              stuck ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            درخواست پیش‌فاکتور
          </Link>
        </div>

        {open && (
          <div
            className="absolute inset-x-0 top-full"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <div className="shell pt-2">
              <div className="overflow-hidden rounded-xl2 border border-line bg-surface shadow-pop">
                <MegaPanel groups={nav.mega[open]} which={open} />
              </div>
            </div>
          </div>
        )}
      </div>

      {mobileOpen && (
        <MobileNav
          nav={nav}
          site={site}
          isActive={isActive}
          onClose={() => setMobileOpen(false)}
          onSearch={() => setSearchOpen(true)}
        />
      )}
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

/** لوگوی آپلودی، یا اگر نباشد، نشان کوتاه + نام برند. */
function Logo({ site, size }: { site: HeaderSite; size: "sm" | "lg" }) {
  if (site.logo) {
    return (
      // ابعاد لوگوی آپلودی از پیش معلوم نیست؛ فقط ارتفاع مهار می‌شود.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={site.logo}
        alt={site.brandName}
        className={cn("w-auto object-contain", size === "lg" ? "h-10 lg:h-14" : "h-9")}
      />
    );
  }

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          "grid place-items-center rounded-xl bg-linear-to-br from-accent to-accent-2 font-black text-white",
          size === "lg" ? "size-10 text-sm lg:size-12 lg:text-base" : "size-9 text-xs",
        )}
      >
        {site.brandShort}
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight text-ink",
            size === "lg" ? "text-lg lg:text-[22px]" : "text-base",
          )}
        >
          {site.brandName}
        </span>
        {site.brandLatin && (
          <span
            dir="ltr"
            className={cn(
              "mt-1 text-end font-semibold uppercase tracking-[0.18em] text-muted",
              size === "lg" ? "text-[9px] lg:text-[10px]" : "text-[8px]",
            )}
          >
            {site.brandLatin}
          </span>
        )}
      </span>
    </span>
  );
}

function MegaPanel({ groups, which }: { groups: MegaGroup[]; which: MegaKey }) {
  const meta = megaMeta[which];

  return (
    <div className="grid grid-cols-12">
      <div className="col-span-9 p-8">
        <div className="mb-7 flex items-baseline justify-between border-b border-line pb-4">
          <p className="text-sm font-bold">{meta.heading}</p>
          <Link href={meta.allHref} className="group text-sm font-medium text-accent">
            {meta.allLabel}
            <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1"> ←</span>
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-x-8 gap-y-7">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="eyebrow mb-4">{group.title}</p>
              <ul className="space-y-3">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="group block">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-ink transition-colors group-hover:text-accent">
                        {item.label}
                        <span className="opacity-0 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:opacity-100">
                          ←
                        </span>
                      </span>
                      <span className="block text-[11px] text-muted">{item.latin}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ستون کمکی برای کاربری که نمی‌داند دنبال کدام دسته است */}
      <aside className="section-deep grain col-span-3 p-8">
        <div className="glow -top-10 start-0 h-40 w-40 opacity-30" style={{ background: "var(--color-accent)" }} />
        <div className="relative">
          <p className="text-base font-bold text-white">چه دستگاهی نیاز دارید؟</p>
          <p className="mt-3 text-sm leading-7 text-white/60">
            اگر مدل دستگاه را نمی‌دانید، با چهار پرسش درباره سطح، آلودگی و متراژ، گزینه‌های مناسب
            سایت شما را فهرست می‌کنیم.
          </p>
          <Link href="/advisor" className={cn(buttonVariants({ variant: "accent", size: "sm" }), "mt-6 w-full")}>
            پیدا کردن دستگاه
          </Link>
          <Link href="/quote" className={cn(buttonVariants({ variant: "glass", size: "sm" }), "mt-2 w-full")}>
            مشاوره با کارشناس
          </Link>
        </div>
      </aside>
    </div>
  );
}

function MobileNav({
  nav,
  site,
  isActive,
  onClose,
  onSearch,
}: {
  nav: SiteNav;
  site: HeaderSite;
  isActive: (item: NavLink) => boolean;
  onClose: () => void;
  onSearch: () => void;
}) {
  const extra: NavLink[] = [
    { label: "مقایسه دستگاه‌ها", href: "/compare", mega: null },
    { label: "قطعات یدکی", href: "/spare-parts", mega: null },
    { label: "تماس با ما", href: "/company/contact", mega: null },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-deep/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-surface shadow-pop">
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo site={site} size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="بستن منو"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onSearch();
            }}
            className="mb-5 flex w-full items-center gap-2.5 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-muted"
          >
            <Search className="size-4" aria-hidden />
            جستجوی محصول، قطعه یا راهنما
          </button>

          <nav className="space-y-1" aria-label="منوی موبایل">
            {[...nav.primary, ...extra].map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-full px-5 py-3 text-[15px] font-bold transition-colors",
                    active ? "bg-accent text-white" : "text-ink hover:bg-canvas",
                  )}
                >
                  {item.label}
                  <span className={active ? "text-white/70" : "text-muted/50"}>←</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/advisor"
            onClick={onClose}
            className={cn(buttonVariants({ variant: "outline" }), "mt-6 w-full")}
          >
            پیدا کردن دستگاه مناسب
          </Link>

          <a
            href={`tel:${site.phone}`}
            className="num mt-6 flex items-center justify-center gap-2 text-lg font-bold text-ink"
            dir="ltr"
          >
            <Phone className="size-4 text-accent" aria-hidden />
            {site.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  );
}
