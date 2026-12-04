import Link from "next/link";

import QuickAdvisor from "@/components/advisor/QuickAdvisor";
import BrandStrip from "@/components/home/BrandStrip";
import CategoryShowcase, { type CategoryShowcaseItem } from "@/components/home/CategoryShowcase";
import CategoryRow from "@/components/home/CategoryRow";
import FeaturedCoverflow from "@/components/home/FeaturedCoverflow";
import HeroBanner from "@/components/home/HeroBanner";
import TrustWheel from "@/components/home/TrustWheel";
import Highlights from "@/components/home/Highlights";
import ProcessScroll from "@/components/home/ProcessScroll";
import ProductCard from "@/components/product/ProductCard";
import ProductTile from "@/components/product/ProductTile";
import ProductVisual from "@/components/ui/ProductVisual";
import Reveal from "@/components/motion/Reveal";
import Carousel from "@/components/ui/Carousel";
import PagedGrid from "@/components/ui/PagedGrid";
import Rail from "@/components/ui/Rail";
import { SectionHeading } from "@/components/ui/Primitives";
import {
  getArticles,
  getBrands,
  getCategories,
  getIndustries,
  getProducts,
  getProjects,
  getServices,
  toCardData,
} from "@/lib/content";
import { articleKindLabels } from "@/lib/data/knowledge";
import { homeSettings } from "@/lib/site";
import { stockScenes, TRUST_STOCK } from "@/lib/category-stock";
import { fa } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  // همه متن‌های این صفحه و فهرست «منتخب» از تنظیمات می‌آید؛ ساختار و چیدمان
  // در کد می‌ماند. مرز عمدی است: واحد فروش باید متن و انتخاب را عوض کند،
  // نه گرید و انیمیشن را.
  const home = homeSettings();
  const all = getProducts();
  const brands = getBrands();
  const categories = getCategories();
  const industries = getIndustries();
  const services = getServices();
  const projects = getProjects();
  const articles = getArticles();

  const featured = home.featured
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map(toCardData);

  const brandNames = Object.fromEntries(brands.map((b) => [b.slug, b.name]));

  const serviceCards = services.map((s) => (
    <Link key={s.slug} href={`/services/${s.slug}`} className="card card-hover group block h-full p-4 lg:p-6">
      <p className="truncate text-[10px] uppercase tracking-wider text-muted lg:text-[11px]">{s.latin}</p>
      <p className="mt-1.5 text-sm font-bold leading-6 transition-colors group-hover:text-accent lg:text-base">
        {s.name}
      </p>
      <p className="mt-2.5 hidden text-sm leading-7 text-muted sm:block">{s.blurb}</p>
    </Link>
  ));

  // ردیف دسته‌ها: یا همان‌هایی که مدیر انتخاب کرده، به همان ترتیب؛ یا اگر
  // چیزی انتخاب نشده، سه دسته اولی که محصول دارند. دسته بی‌محصول هرگز ردیف
  // خالی نمی‌گیرد.
  const chosen = home.rowCategories
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const rows = (chosen.length ? chosen : categories)
    .map((category) => ({
      category,
      products: all
        .filter((p) => p.category === category.slug)
        .slice(0, 5)
        .map(toCardData),
    }))
    .filter((row) => row.products.length > 0)
    .slice(0, chosen.length ? undefined : 3);

  // کادر دسته‌ها روی موبایل: یک عکس برای هر دسته — عکس دسته از پنل، وگرنه
  // عکس یکی از محصولاتش، وگرنه عکس پیش‌فرض.
  const dash = (n: number) => (n > 0 ? fa(n) : "—");
  const showcaseItems: CategoryShowcaseItem[] = categories.map((c) => {
    const items = all.filter((p) => p.category === c.slug);
    const uploaded = [c.image, ...items.map((p) => p.image)].find((src): src is string => Boolean(src));
    const scene = uploaded ? { src: uploaded, alt: c.name } : stockScenes(c.slug)[0];
    return {
      slug: c.slug,
      name: c.name,
      latin: c.latin,
      blurb: c.blurb,
      stats: [
        { value: dash(items.length), label: "مدل" },
        { value: dash(new Set(items.map((p) => p.brand)).size), label: "برند" },
        {
          value: dash(new Set(items.flatMap((p) => p.applications.map((a) => a.industry))).size),
          label: "صنعت",
          restOnly: true,
        },
        { value: "رایگان", label: "مشاوره", restOnly: true },
      ],
      scene,
    };
  });

  return (
    // فقط موبایل، با order در یک ستون flex: بنر (−۹)، مشاور انتخاب (−۸)،
    // دسته‌بندی (−۷)، محصولات منتخب (−۶)، چرا ما (−۵)، خدمات (−۴)، راهکارها
    // (−۳)، بعد بقیه به ترتیب کد. دسکتاپ اصلاً flex نیست و ترتیبش دست نمی‌خورد.
    <div className="max-sm:flex max-sm:flex-col">
      {/* ══════════════════════════ ۰۱ — بنر، نوار مزایا، برندها */}
      <div className="max-sm:-order-9">
        <HeroBanner banner={home} />
      </div>
      <Highlights items={home.highlights} />
      <BrandStrip title={home.brandsTitle} brands={brands} />

      {/* ═══════════════════════ ۰۲ — ردیف دسته‌ها: کاشی + پنج محصول */}
      {rows.length > 0 && (
        <div className="shell space-y-4 lg:space-y-6">
          {rows.map((row) => (
            <Reveal key={row.category.slug}>
              <CategoryRow category={row.category} products={row.products} brandNames={brandNames} />
            </Reveal>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════ ۰۳ — مشاور انتخاب دستگاه */}
      <div className="shell pt-10 max-sm:-order-8 max-sm:pt-4 lg:pt-16">
        <Reveal>
          <QuickAdvisor />
        </Reveal>
      </div>

      {/*
        از اینجا به پایین، موبایل‌اول: هر فهرست روی گوشی یک ردیف کشیدنی است،
        نه کارت‌های تمام‌عرض زیر هم. صفحه اصلی روی گوشی بیست هزار پیکسل بود؛
        بخش محصولات منتخب به‌تنهایی چهار هزار.
      */}

      {/* ══════════════════════════════════════ 03 — دسته‌بندی محصولات */}
      <section className="shell py-12 max-sm:-order-7 max-sm:pb-8 max-sm:pt-10 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow={home.categoriesEyebrow}
            title={home.categoriesTitle}
            lead={home.categoriesLead}
            action={
              <Link href="/products" className={buttonVariants({ variant: "outline", size: "sm" })}>
                همه ←
              </Link>
            }
          />
          {/* موبایل: یک کادر با برچسب دسته‌ها؛ از sm به بالا همان کاروسل قبلی. */}
          <div className="sm:hidden">
            <CategoryShowcase items={showcaseItems} />
          </div>
          <Carousel
            label={home.categoriesTitle}
            item="[&>*]:w-[40%] sm:[&>*]:w-[28%]"
            className="max-sm:hidden"
          >
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/products/${c.slug}`}
                className="card card-hover group block h-full overflow-hidden"
              >
                <ProductVisual
                  kind={c.slug}
                  src={c.image}
                  ratio="aspect-square lg:aspect-[16/11]"
                  label={c.name}
                  className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                />
                <div className="p-3 lg:p-5">
                  <p className="text-sm font-bold leading-6 transition-colors group-hover:text-accent lg:text-base">
                    {c.name}
                  </p>
                  <p className="mt-1 hidden truncate text-[11px] uppercase tracking-wider text-muted sm:block">
                    {c.latin}
                  </p>
                </div>
              </Link>
            ))}
          </Carousel>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════ 04 — محصولات منتخب
          روی موبایل درست زیر دسته‌بندی. */}
      {/* کارت‌های کناری کاروسل موبایل تا لبه صفحه بیرون می‌زنند؛ بُرش روی خود بخش است. */}
      <section className="border-y border-line bg-surface py-12 max-sm:-order-6 max-sm:overflow-hidden max-sm:py-10 lg:py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.featuredEyebrow}
              title={home.featuredTitle}
              lead={home.featuredLead}
              action={
                <Link href="/products" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه ←
                </Link>
              }
            />
            {/* گوشی: کاروسل coverflow در قاب تیره (سبک «چرا سفال؟» کیان‌بهساز).
                تبلت: کاشی فشرده. دسکتاپ: کارت کامل با مشخصات. */}
            <div className="sm:hidden">
              <FeaturedCoverflow products={featured} brandNames={brandNames} />
            </div>
            <Rail item="[&>*]:w-[46%] sm:[&>*]:w-[31%]" className="max-sm:hidden lg:hidden">
              {featured.map((p) => (
                <div key={p.slug}>
                  <ProductTile product={p} brandName={brandNames[p.brand]} />
                </div>
              ))}
            </Rail>
            <div className="hidden gap-5 lg:grid lg:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════ 05 — راهکار بر اساس صنعت
          روی موبایل زیر «خدمات». */}
      <section className="section-deep grain py-12 max-sm:-order-3 lg:py-20">
        <div
          className="glow -top-16 end-[15%] h-80 w-80 opacity-20"
          style={{ background: "var(--color-accent)" }}
        />
        <div className="shell relative">
          <Reveal>
            <SectionHeading
              tone="deep"
              eyebrow={home.solutionsEyebrow}
              title={home.solutionsTitle}
              lead={home.solutionsLead}
              action={
                <Link href="/solutions" className={buttonVariants({ variant: "glass", size: "sm" })}>
                  همه ←
                </Link>
              }
            />
            <Rail>
              {industries.slice(0, 6).map((industry) => (
                <Link
                  key={industry.slug}
                  href={`/solutions/${industry.slug}`}
                  className="card-deep group flex h-full flex-col p-5 transition-all duration-500 hover:border-white/20 hover:shadow-lift lg:p-7"
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-accent">{industry.latin}</p>
                  <p className="mt-2 text-lg font-bold text-white lg:mt-3 lg:text-xl">{industry.name}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-white/50 lg:mt-3">{industry.blurb}</p>
                  {/* پاورقی به کف کارت سنجاق می‌شود تا خط جداکننده در کل ردیف هم‌تراز بماند */}
                  <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/40 lg:pt-5">
                    <span>
                      {fa(industry.problems.length)} مسئله رایج · {fa(industry.recommendedCategories.length)} دسته
                    </span>
                    <span className="text-accent transition-transform duration-300 group-hover:-translate-x-1">←</span>
                  </div>
                </Link>
              ))}
            </Rail>
          </Reveal>
        </div>
      </section>

      {/* ════════════════════════════ ۰۶ — مسیر کار (اسکرول افقی pin‌شده) */}
      <ProcessScroll />

      {/* ══════════════════════════════════════════════ 07 — چرا ما */}
      <section className="shell py-12 max-sm:-order-5 lg:py-20">
        {/* فقط موبایل: عکس تمام‌عرض بالای بخش، هم‌قد کادر چرخ (۱۶.۸rem). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={home.trustImage || TRUST_STOCK}
          alt=""
          loading="lazy"
          decoding="async"
          className="-mx-4 -mt-12 mb-10 block h-[16.8rem] w-[calc(100%+2rem)] max-w-none object-cover sm:hidden"
        />
        <Reveal>
          <SectionHeading eyebrow={home.trustEyebrow} title={home.trustTitle} />
          {/* گوشی: چرخ عنوان‌ها و شرح کوتاه کنارش (سبک «از خاک تا سازه»). */}
          <div className="sm:hidden">
            <TrustWheel items={home.trust} />
          </div>
          <Rail item="[&>*]:w-[72%] sm:[&>*]:w-[40%]" desktop="lg:grid-cols-5" className="max-sm:hidden">
            {home.trust.map((item, i) => (
              <div
                key={item.title}
                className="rounded-xl2 border border-line bg-surface p-5 transition-colors hover:bg-canvas lg:p-6"
              >
                <span className="num block text-xs font-bold text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 font-bold leading-6 lg:mt-4">{item.title}</p>
                <p className="mt-2 text-sm leading-7 text-muted">{item.body}</p>
              </div>
            ))}
          </Rail>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════════════ 07 — پروژه‌ها */}
      <section className="border-y border-line bg-surface py-12 lg:py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.projectsEyebrow}
              title={home.projectsTitle}
              lead={home.projectsLead}
              action={
                <Link href="/company/projects" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه ←
                </Link>
              }
            />
            <Rail>
              {projects.slice(0, 3).map((p) => (
                <article key={p.slug} className="card card-hover h-full p-5 lg:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="eyebrow truncate">{p.location}</p>
                    <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent">
                      {p.area}
                    </span>
                  </div>
                  <h3 className="mt-3 font-bold leading-7 lg:mt-4 lg:text-lg">{p.title}</h3>
                  <p className="mt-2 line-clamp-4 text-sm leading-7 text-muted lg:mt-3 lg:line-clamp-none">
                    {p.result}
                  </p>
                </article>
              ))}
            </Rail>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 08 — خدمات */}
      <section className="shell py-12 max-sm:-order-4 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow={home.servicesEyebrow}
            title={home.servicesTitle}
            lead={home.servicesLead}
            action={
              <Link href="/services" className={buttonVariants({ variant: "outline", size: "sm" })}>
                همه ←
              </Link>
            }
          />
          {/* گوشی: کاروسل ساده، هر صفحه ۴ خدمت در گرید دوتایی (بدون توضیح).
              تبلت و دسکتاپ: همان گرید کامل. */}
          <PagedGrid perPage={4} label={home.servicesTitle} className="sm:hidden">
            {serviceCards}
          </PagedGrid>
          <div className="grid grid-cols-2 gap-3 max-sm:hidden sm:gap-4 lg:grid-cols-4">{serviceCards}</div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════════════ 09 — دانش */}
      <section className="border-t border-line bg-surface py-12 lg:py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.knowledgeEyebrow}
              title={home.knowledgeTitle}
              action={
                <Link href="/knowledge" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه ←
                </Link>
              }
            />
            <Rail>
              {articles.slice(0, 3).map((a) => (
                <Link
                  key={a.slug}
                  href={`/knowledge/${a.slug}`}
                  className="card card-hover group flex h-full flex-col p-5 lg:p-7"
                >
                  <p className="eyebrow-accent">{articleKindLabels[a.kind]}</p>
                  <h3 className="mt-3 font-bold leading-7 transition-colors group-hover:text-accent lg:text-lg lg:leading-8">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-muted lg:mt-3 lg:line-clamp-none">
                    {a.excerpt}
                  </p>
                  <p className="mt-auto pt-5 text-xs text-muted">{fa(a.readingTime)} دقیقه مطالعه</p>
                </Link>
              ))}
            </Rail>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 10 — CTA پایانی */}
      <section className="section-deep grain py-14 lg:py-24">
        <div
          className="glow bottom-[-6rem] start-1/2 h-96 w-[36rem] -translate-x-1/2 opacity-25"
          style={{ background: "var(--color-accent)" }}
        />
        <div className="shell relative text-center">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-section font-black text-white text-balance">
              {home.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-8 text-white/55 lg:mt-5 lg:leading-9">{home.ctaLead}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap lg:mt-9">
              <Link
                href={home.ctaPrimaryHref}
                className={cn(buttonVariants({ variant: "accent" }), "w-full px-7 py-3.5 text-[15px] sm:w-auto")}
              >
                {home.ctaPrimaryLabel}
              </Link>
              <Link
                href={home.ctaSecondaryHref}
                className={cn(buttonVariants({ variant: "glass" }), "w-full px-7 py-3.5 text-[15px] sm:w-auto")}
              >
                {home.ctaSecondaryLabel}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
