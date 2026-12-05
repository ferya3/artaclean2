import "server-only";

import path from "node:path";

import { DATA_DIR } from "@/lib/db/paths";

/**
 * محل ذخیره تصاویر.
 *
 * عمداً داخل public نیست: `next start` فقط فایل‌هایی از public را سرو می‌کند
 * که هنگام build وجود داشته‌اند، پس هر عکسی که بعداً از پنل آپلود می‌شد روی
 * سایت ۴۰۴ می‌داد. حالا فایل‌ها کنار دیتابیس‌اند و route handler
 * `src/app/uploads/[file]/route.ts` آن‌ها را سرو می‌کند. نشانی عمومی همان
 * `/uploads/<hash>.webp` ماند، پس رکوردهای قبلی دست نمی‌خورند.
 *
 * در فایل جدا از images.ts: آن یکی sharp و دیتابیس را بار می‌کند و route
 * سرو تصاویر برای خواندن یک فایل از دیسک به هیچ‌کدام نیاز ندارد.
 */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

/** محل قدیمی؛ فقط برای خواندن فایل‌هایی که پیش از این تغییر آپلود شده‌اند. */
export const LEGACY_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/** نام فایل همیشه از هش محتوا ساخته می‌شود؛ هر چیز دیگری درخواست ساختگی است. */
export const UPLOAD_NAME = /^[a-f0-9]{16}\.webp$/;
