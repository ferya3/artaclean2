import "server-only";

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { DATA_DIR } from "@/lib/db/client";
import { insertMedia } from "@/lib/db/queries";

/**
 * محل ذخیره تصاویر.
 *
 * عمداً داخل public نیست: `next start` فقط فایل‌هایی از public را سرو می‌کند
 * که هنگام build وجود داشته‌اند، پس هر عکسی که بعداً از پنل آپلود می‌شد روی
 * سایت ۴۰۴ می‌داد. حالا فایل‌ها کنار دیتابیس‌اند و route handler
 * `src/app/uploads/[file]/route.ts` آن‌ها را سرو می‌کند. نشانی عمومی همان
 * `/uploads/<hash>.webp` ماند، پس رکوردهای قبلی دست نمی‌خورند.
 */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

/** محل قدیمی؛ فقط برای خواندن فایل‌هایی که پیش از این تغییر آپلود شده‌اند. */
export const LEGACY_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/** نام فایل همیشه از هش محتوا ساخته می‌شود؛ هر چیز دیگری درخواست ساختگی است. */
export const UPLOAD_NAME = /^[a-f0-9]{16}\.webp$/;

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export interface StoredImage {
  filename: string;
  width: number;
  height: number;
  bytes: number;
}

/**
 * بیشینه پهنای ذخیره‌شده.
 * ۱۶۰۰ برای عکس محصول و لوگو کافی است. بنر صفحه اصلی تقریباً کل عرض صفحه
 * را می‌گیرد و روی نمایشگر رتینا با ۱۶۰۰ پیکسل تار دیده می‌شود؛ فقط همان
 * ۲۴۰۰ می‌گیرد، نه همه — وگرنه هر کارت محصول بی‌جهت سنگین می‌شد.
 */
export const IMAGE_WIDTHS = [1600, 2400] as const;
export type ImageWidth = (typeof IMAGE_WIDTHS)[number];

/**
 * ذخیره تصویر آپلودی.
 *
 * هر چه آپلود می‌شود به WebP تبدیل می‌شود، نه ذخیره خام. عکس محصول که از
 * کاتالوگ سازنده می‌آید معمولاً PNG چند مگابایتی است؛ روی صفحه‌ای که ۲۴ کارت
 * محصول دارد این تفاوت بین ۳۰ مگابایت و ۱.۵ مگابایت است.
 *
 * نام فایل از محتوا ساخته می‌شود (هش)، نه از نام اصلی: نام کاربر می‌تواند
 * «../../etc/passwd» یا یک نام تکراری باشد.
 */
export async function storeImage(file: File, maxWidth: ImageWidth = 1600): Promise<StoredImage> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("فرمت تصویر پشتیبانی نمی‌شود (JPEG، PNG، WebP یا AVIF).");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("حجم تصویر بیش از ۸ مگابایت است.");
  }

  const input = Buffer.from(await file.arrayBuffer());

  const output = await sharp(input)
    .rotate() // اعمال جهت EXIF، وگرنه عکس موبایل چرخیده ذخیره می‌شود
    .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const hash = crypto.createHash("sha256").update(output.data).digest("hex").slice(0, 16);
  const filename = `${hash}.webp`;

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), output.data);

  const stored: StoredImage = {
    filename,
    width: output.info.width,
    height: output.info.height,
    bytes: output.info.size,
  };

  insertMedia(stored);
  return stored;
}
