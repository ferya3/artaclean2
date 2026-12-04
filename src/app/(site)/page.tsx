import Link from "next/link";

import QuickAdvisor from "@/components/advisor/QuickAdvisor";
import BrandStrip from "@/components/home/BrandStrip";
import CategoryRow from "@/components/home/CategoryRow";
import HeroBanner from "@/components/home/HeroBanner";
import Highlights from "@/components/home/Highlights";
import ProcessScroll from "@/components/home/ProcessScroll";
import ProductCard from "@/components/product/ProductCard";
import ProductVisual from "@/components/ui/ProductVisual";
import Reveal from "@/components/motion/Reveal";
import Carousel from "@/components/ui/Carousel";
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

  return (
    <>
      {/* ══════════════════════════ ۰۱ — بنر، نوار مزایا، برندها */}
      <HeroBanner banner={home} />
      <Highlights items={home.highlights} />
      <BrandStrip title={home.brandsTitle} brands={brands} />

      {/* ═══════════════════════ ۰۲ — ردیف دسته‌ها: کاشی + پنج محصول */}
      {rows.length > 0 && (
        <div className="shell space-y-6">
          {rows.map((row) => (
            <Reveal key={row.category.slug}>
              <CategoryRow category={row.category} products={row.products} brandNames={brandNames} />
            </Reveal>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════ ۰۳ — مشاور انتخاب دستگاه */}
      <div className="shell pt-16">
        <Reveal>
          <QuickAdvisor />
        </Reveal>
      </div>

      {/* ══════════════════════════════════════ 03 — دسته‌بندی محصولات */}
      <section className="shell py-20">
        <Reveal>
          <SectionHeading
            eyebrow={home.categoriesEyebrow}
            title={home.categoriesTitle}
            lead={home.categoriesLead}
            action={
              <Link href="/products" className={buttonVariants({ variant: "outline", size: "sm" })}>
                همه دسته‌ها ←
              </Link>
            }
          />
        </Reveal>

        {/*
          دسکتاپ: کاروسل با همه دسته‌ها. موبایل و تبلت: همان گرید قبلی با هشت
          دسته اول — روی صفحه کوچک، گرید همه‌چیز را با یک اسکرول نشان می‌دهد و
          کاروسل فقط پنهان‌شان می‌کرد. یک DOM برای هر دو؛ CSS تصمیم می‌گیرد.
        */}
        <Carousel label={home.categoriesTitle}>
          {categories.map((c, i) => (
            <Reveal
              key={c.slug}
              // تأخیر بر اساس جایگاه در نما، نه در کل فهرست: کارت نهم وقتی
              // با کاروسل وارد دید می‌شود، نباید نیم ثانیه منتظر بماند.
              delay={(i % 4) * 60}
              className={i >= 8 ? "max-lg:hidden" : undefined}
            >
              <Link href={`/products/${c.slug}`} className="card card-hover group block h-full overflow-hidden">
                <ProductVisual
                  kind={c.slug}
                  src={c.image}
                  ratio="aspect-[16/11]"
                  label={c.name}
                  className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                />
                <div className="p-5">
                  <p className="font-bold transition-colors group-hover:text-accent">{c.name}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-muted">{c.latin}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </Carousel>
      </section>

      {/* ══════════════════════════════════════ 04 — محصولات منتخب */}
      <section className="border-y border-line bg-surface py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.featuredEyebrow}
              title={home.featuredTitle}
              lead={home.featuredLead}
              action={
                <Link href="/products" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه محصولات ←
                </Link>
              }
            />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════ 05 — راهکار بر اساس صنعت */}
      <section className="section-deep grain py-20">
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
                  همه راهکارها ←
                </Link>
              }
            />
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.slice(0, 6).map((industry, i) => (
              <Reveal key={industry.slug} delay={i * 60}>
                <Link
                  href={`/solutions/${industry.slug}`}
                  className="card-deep group flex h-full flex-col p-7 transition-all duration-500 hover:border-white/20 hover:shadow-lift"
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-accent">{industry.latin}</p>
                  <p className="mt-3 text-xl font-bold text-white">{industry.name}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-white/50">{industry.blurb}</p>
                  {/* پاورقی به کف کارت سنجاق می‌شود تا خط جداکننده در کل ردیف هم‌تراز بماند */}
                  <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/40">
                    <span>
                      {fa(industry.problems.length)} مسئله رایج · {fa(industry.recommendedCategories.length)} دسته
                    </span>
                    <span className="text-accent transition-transform duration-300 group-hover:-translate-x-1">←</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════ ۰۶ — مسیر کار (اسکرول افقی pin‌شده) */}
      <ProcessScroll />

      {/* ══════════════════════════════════════════════ 07 — چرا ما */}
      <section className="shell py-20">
        <Reveal>
          <SectionHeading
            eyebrow={home.trustEyebrow}
            title={home.trustTitle}
          />
        </Reveal>
        <div className="grid gap-px overflow-hidden rounded-xl2 border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {home.trust.map((item, i) => (
            <div key={item.title} className="group bg-surface p-7 transition-colors hover:bg-canvas">
              <span className="num block text-xs font-bold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-4 font-bold leading-6">{item.title}</p>
              <p className="mt-2.5 text-sm leading-7 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 07 — پروژه‌ها */}
      <section className="border-y border-line bg-surface py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.projectsEyebrow}
              title={home.projectsTitle}
              lead={home.projectsLead}
              action={
                <Link href="/company/projects" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه پروژه‌ها ←
                </Link>
              }
            />
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-3">
            {projects.slice(0, 3).map((p, i) => (
              <Reveal key={p.slug} delay={i * 70}>
                <article className="card card-hover h-full p-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="eyebrow">{p.location}</p>
                    <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent">
                      {p.area}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold leading-7">{p.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{p.result}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 08 — خدمات */}
      <section className="shell py-20">
        <Reveal>
          <SectionHeading
            eyebrow={home.servicesEyebrow}
            title={home.servicesTitle}
            lead={home.servicesLead}
            action={
              <Link href="/services" className={buttonVariants({ variant: "outline", size: "sm" })}>
                همه خدمات ←
              </Link>
            }
          />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={i * 50}>
              <Link href={`/services/${s.slug}`} className="card card-hover group block h-full p-6">
                <p className="text-[11px] uppercase tracking-wider text-muted">{s.latin}</p>
                <p className="mt-1.5 font-bold transition-colors group-hover:text-accent">{s.name}</p>
                <p className="mt-2.5 text-sm leading-7 text-muted">{s.blurb}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 09 — دانش */}
      <section className="border-t border-line bg-surface py-20">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow={home.knowledgeEyebrow}
              title={home.knowledgeTitle}
              action={
                <Link href="/knowledge" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  همه مقالات ←
                </Link>
              }
            />
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-3">
            {articles.slice(0, 3).map((a, i) => (
              <Reveal key={a.slug} delay={i * 70}>
                <Link href={`/knowledge/${a.slug}`} className="card card-hover group block h-full p-7">
                  <p className="eyebrow-accent">{articleKindLabels[a.kind]}</p>
                  <h3 className="mt-3 text-lg font-bold leading-8 transition-colors group-hover:text-accent">
                    {a.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{a.excerpt}</p>
                  <p className="mt-6 text-xs text-muted">{fa(a.readingTime)} دقیقه مطالعه</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ 10 — CTA پایانی */}
      <section className="section-deep grain py-24">
        <div
          className="glow bottom-[-6rem] start-1/2 h-96 w-[36rem] -translate-x-1/2 opacity-25"
          style={{ background: "var(--color-accent)" }}
        />
        <div className="shell relative text-center">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-section font-black text-white text-balance">
              {home.ctaTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-9 text-white/55">{home.ctaLead}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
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
    </>
  );
}
