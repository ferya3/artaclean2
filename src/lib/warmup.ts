/**
 * گرم کردن سرور بلافاصله بعد از بالا آمدن.
 *
 * چرا: بعد از هر `pm2 restart`، اولین درخواست به هر صفحه و به route تصاویر
 * باید کد آن را بار کند (در تست، صفحه اصلی سرد ۳۰ برابر کندتر از گرم و route
 * تصاویر ۱۰ برابر). اگر اولین بازدیدکننده بعد از deploy خود PageSpeed باشد،
 * همین تأخیر مستقیم در TTFB و LCP (عکس بنر موبایل) می‌نشیند و نمره پایین
 * می‌آید. حالا خود سرور چند ثانیه بعد از بالا آمدن، صفحه اصلی، صفحه‌هایی که
 * از آن لینک شده‌اند و نسخه‌های موبایل عکس‌های آپلودی‌اش را یک بار درخواست
 * می‌کند — نسخه‌ای از عکس که هنوز ساخته نشده هم همین‌جا ساخته می‌شود، نه سر
 * درخواست اولین کاربر.
 *
 * درخواست‌ها پشت‌سرهم‌اند، نه هم‌زمان، تا سرور تازه بالا آمده زیر بار نرود.
 * هر خطایی بی‌صدا رد می‌شود: گرم کردن نباید هیچ‌وقت سرور را از کار بیندازد.
 */

const MAX_PAGES = 20;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function origins(): string[] {
  const port = process.env.PORT || "3000";
  const list = [`http://127.0.0.1:${port}`, `http://[::1]:${port}`];
  // نشانی‌ای که خود Next به آن گوش می‌دهد (اگر با -H به IP خاصی بسته شده باشد).
  const own = process.env.__NEXT_PRIVATE_ORIGIN;
  if (own) list.unshift(own);
  return list;
}

async function get(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "x-warmup": "1" }, signal: AbortSignal.timeout(20_000) });
    const body = await res.text();
    return res.ok ? body : null;
  } catch {
    return null;
  }
}

/** صفحه اصلی را تا وقتی سرور جواب بدهد امتحان می‌کند (حداکثر حدود ۳۰ ثانیه). */
async function firstResponse(): Promise<{ base: string; html: string } | null> {
  for (let attempt = 0; attempt < 60; attempt++) {
    for (const base of origins()) {
      const html = await get(`${base}/`);
      if (html) return { base, html };
    }
    await sleep(500);
  }
  return null;
}

export async function warmUp(): Promise<void> {
  const started = Date.now();
  const first = await firstResponse();
  if (!first) return;
  const { base, html } = first;

  // نسخه‌های گوشی (۴۸۰ و ۷۶۸) عکس‌های آپلودی صفحه اصلی؛ بنر موبایل هم اینجاست.
  const images = new Set(html.match(/\/uploads\/[a-f0-9]{16}\.webp\?w=(?:480|768)/g) ?? []);

  // صفحه‌های داخلی لینک‌شده از صفحه اصلی (منو، دسته‌ها، فوتر).
  const pages = new Set<string>();
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (href === "/" || /^\/(admin|api|_next|uploads)(\/|$)/.test(href) || /\.[a-z0-9]+$/i.test(href)) continue;
    pages.add(href);
    if (pages.size >= MAX_PAGES) break;
  }

  for (const url of [...images, ...pages]) await get(base + url);

  console.log(`[warmup] ready in ${Date.now() - started}ms: home, ${pages.size} pages, ${images.size} images`);
}
