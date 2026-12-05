import fs from "node:fs/promises";
import path from "node:path";

import { RESPONSIVE_WIDTHS } from "@/lib/responsive";
import { LEGACY_UPLOAD_DIR, UPLOAD_DIR, UPLOAD_NAME } from "@/lib/upload-paths";

/**
 * سرو تصاویر آپلودی.
 *
 * چرا یک route و نه پوشه public: `next start` فایل‌هایی را که بعد از build
 * به public اضافه شوند سرو نمی‌کند، پس عکسی که از پنل آپلود می‌شد روی سایت
 * زنده ۴۰۴ می‌داد.
 *
 * نام فایل با الگوی سخت‌گیرانه بررسی می‌شود (۱۶ رقم هگز + .webp) — یعنی
 * `..`، اسلش یا هر مسیر دیگری پیش از رسیدن به دیسک رد می‌شود.
 *
 * `?w=480|768|1200`: نسخه‌ی کوچک‌تر برای srcset. عکس آپلودی تا ۱۶۰۰ (بنر ۲۴۰۰)
 * پیکسل ذخیره می‌شود و گوشی حدود ۷۰۰ لازم دارد؛ بار اول با sharp ساخته و در
 * `uploads/variants/` نگه داشته می‌شود و بعد از دیسک سرو می‌شود. فقط همین سه
 * عرض پذیرفته می‌شود تا کسی نتواند سرور را به ساختن هر اندازه‌ای وادارد.
 * عکس‌هایی که پیش از این تغییر آپلود شده‌اند هم بی‌آپلود دوباره همین را دارند.
 */
const VARIANT_DIR = path.join(UPLOAD_DIR, "variants");
const HEADERS = {
  "Content-Type": "image/webp",
  // نام از هش محتوا ساخته شده: محتوای یک نشانی هرگز عوض نمی‌شود.
  "Cache-Control": "public, max-age=31536000, immutable",
};

async function readOriginal(file: string): Promise<Buffer | null> {
  for (const dir of [UPLOAD_DIR, LEGACY_UPLOAD_DIR]) {
    try {
      return await fs.readFile(path.join(dir, file));
    } catch {
      // در پوشه بعدی دنبالش بگرد.
    }
  }
  return null;
}

function send(data: Buffer) {
  return new Response(new Uint8Array(data), {
    headers: { ...HEADERS, "Content-Length": String(data.byteLength) },
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!UPLOAD_NAME.test(file)) return new Response("Not found", { status: 404 });

  const w = Number(new URL(request.url).searchParams.get("w"));
  const width = (RESPONSIVE_WIDTHS as readonly number[]).includes(w) ? w : null;

  if (width) {
    const variant = path.join(VARIANT_DIR, file.replace(/\.webp$/, `-w${width}.webp`));
    try {
      return send(await fs.readFile(variant));
    } catch {
      // هنوز ساخته نشده.
    }
    const original = await readOriginal(file);
    if (!original) return new Response("Not found", { status: 404 });
    // sharp (کتابخانه بومی) فقط همین‌جا و فقط بار اول هر اندازه بار می‌شود.
    // قبلاً بالای فایل import می‌شد و اولین درخواست بعد از هر ری‌استارت سرور —
    // حتی برای نسخه‌ای که روی دیسک آماده است — منتظر بار شدنش می‌ماند؛ عکس
    // بنر موبایل (LCP) از همین route می‌آید.
    const { default: sharp } = await import("sharp");
    const data = await sharp(original).resize({ width, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
    // نوشتن در فایل موقت و rename: دو درخواست هم‌زمان فایل نیمه‌کاره نمی‌سازند.
    try {
      await fs.mkdir(VARIANT_DIR, { recursive: true });
      const tmp = `${variant}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, data);
      await fs.rename(tmp, variant);
    } catch {
      // نوشتن نشد (مثلاً دسترسی): همین بار از حافظه سرو می‌شود.
    }
    return send(data);
  }

  const original = await readOriginal(file);
  if (!original) return new Response("Not found", { status: 404 });
  return send(original);
}
