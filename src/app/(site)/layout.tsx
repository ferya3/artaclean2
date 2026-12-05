import CompareBar from "@/components/compare/CompareBar";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import StickyCta from "@/components/layout/StickyCta";
import { SiteDataProvider } from "@/components/providers/SiteData";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { getIndustries, getProducts } from "@/lib/content";
import { siteNav } from "@/lib/nav";
import { buildSpecMaxima } from "@/lib/scale";
import { siteSettings } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";

/** پوسته سایت عمومی: هدر، فوتر و لایه‌های شناور. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = siteSettings();
  const nav = siteNav();

  // دو جدول کوچکی که کامپوننت‌های کلاینت لازم دارند؛ بقیه داده با
  // Server Action گرفته می‌شود، نه از طریق باندل.
  const siteData = {
    maxima: buildSpecMaxima(getProducts()),
    industryNames: Object.fromEntries(getIndustries().map((i) => [i.slug, i.name])),
  };

  // هویت سایت برای گوگل: نام برند (فارسی و لاتین)، نشانی، لوگو و راه تماس.
  // WebSite نامی است که گوگل بالای نتیجه‌ها نشان می‌دهد؛ Organization پنل
  // دانش برند. نشانی‌ها مطلق‌اند، از SITE_URL.
  const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.brandName,
      alternateName: site.brandLatin || undefined,
      url: `${SITE_URL}/`,
      inLanguage: "fa-IR",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.brandName,
      alternateName: site.brandLatin || undefined,
      url: `${SITE_URL}/`,
      logo: absolute(site.logo || "/icon.svg"),
      email: site.email || undefined,
      telephone: site.phone || undefined,
      sameAs: site.social.map((s) => s.href).filter((href) => /^https?:\/\//.test(href)),
    },
  ];

  return (
    <SiteDataProvider value={siteData}>
      <script
        type="application/ld+json"
        // داده‌ی ثابت سایت؛ «<» گریز داده می‌شود تا متن مدیر نتواند تگ script را ببندد.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}
      />
      {/* حالت جعبه‌ای فقط یک کلاس روی پوسته بیرونی است؛ چیدمان در globals.css. */}
      <div className={site.layout === "wide" ? undefined : "site-boxed"}>
        <div className="site-frame">
          <SmoothScroll />
          <Header
            nav={nav}
            site={{
              logo: site.logo,
              brandName: site.brandName,
              brandLatin: site.brandLatin,
              brandShort: site.brandShort,
              phone: site.phone,
              phoneDisplay: site.phoneDisplay,
              email: site.email,
              topbar: site.topbar,
            }}
          />
          <main className="flex-1">{children}</main>
          <Footer nav={nav} site={site} />
          <CompareBar />
          <StickyCta />
        </div>
      </div>
    </SiteDataProvider>
  );
}
