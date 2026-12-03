import fs from "node:fs/promises";
import path from "node:path";

import { LEGACY_UPLOAD_DIR, UPLOAD_DIR, UPLOAD_NAME } from "@/lib/images";

/**
 * سرو تصاویر آپلودی.
 *
 * چرا یک route و نه پوشه public: `next start` فایل‌هایی را که بعد از build
 * به public اضافه شوند سرو نمی‌کند، پس عکسی که از پنل آپلود می‌شد روی سایت
 * زنده ۴۰۴ می‌داد.
 *
 * نام فایل با الگوی سخت‌گیرانه بررسی می‌شود (۱۶ رقم هگز + .webp) — یعنی
 * `..`، اسلش یا هر مسیر دیگری پیش از رسیدن به دیسک رد می‌شود.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!UPLOAD_NAME.test(file)) return new Response("Not found", { status: 404 });

  for (const dir of [UPLOAD_DIR, LEGACY_UPLOAD_DIR]) {
    try {
      const data = await fs.readFile(path.join(dir, file));
      return new Response(new Uint8Array(data), {
        headers: {
          "Content-Type": "image/webp",
          "Content-Length": String(data.byteLength),
          // نام از هش محتوا ساخته شده: محتوای یک نشانی هرگز عوض نمی‌شود.
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // در پوشه بعدی دنبالش بگرد.
    }
  }

  return new Response("Not found", { status: 404 });
}
