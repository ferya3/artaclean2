"use client";

import { ImageOff, Loader2, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import { uploadImageAction } from "@/app/(admin)/admin/actions";

/** هم‌سقف با storeImage در src/lib/images.ts. */
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * انتخاب تصویر.
 *
 * آپلود جدا از ذخیره فرم انجام می‌شود و بلافاصله یک نشانی برمی‌گرداند که در
 * رکورد می‌نشیند. دلیلش این است که بدنه رکورد به‌صورت JSON ارسال می‌شود و
 * فایل در JSON جا نمی‌شود؛ مزیت جانبی‌اش این است که پیش‌نمایش واقعی (نسخه
 * WebP ساخته‌شده) را می‌بینید، نه فایل محلی.
 */
export default function ImagePicker({
  label,
  hint,
  value,
  onChange,
  maxWidth = 1600,
  emptyText = "بدون تصویر — تصویر برداری نمایش داده می‌شود",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (next: string) => void;
  maxWidth?: 1600 | 2400;
  emptyText?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const upload = (file: File) => {
    setError(null);

    // همان سقف storeImage، پیش از ارسال: فایل بزرگ‌تر بی‌جهت چند مگابایت
    // آپلود می‌شد و بعد رد می‌شد.
    if (file.size > MAX_BYTES) {
      setError(`حجم تصویر ${(file.size / 1024 / 1024).toFixed(1)} مگابایت است؛ حداکثر ۸ مگابایت.`);
      return;
    }

    const form = new FormData();
    form.set("file", file);
    form.set("max", String(maxWidth));
    startTransition(async () => {
      // اکشن در خطاهای سطح Next (مثلاً سقف حجم درخواست) پرتاب می‌کند، نه
      // اینکه { error } برگرداند. بدون catch، آپلود بی‌صدا شکست می‌خورد و
      // کاربر فقط می‌بیند که پیش‌نمایش ظاهر نشد.
      try {
        const result = await uploadImageAction(form);
        if (result.error) setError(result.error);
        else if (result.url) onChange(result.url);
      } catch {
        setError("آپلود ناموفق بود. اتصال را بررسی کنید یا تصویر کوچک‌تری بفرستید.");
      }
    });
  };

  return (
    <div>
      <span className="mb-2 block text-[11px] font-medium text-muted">{label}</span>

      <div className="relative overflow-hidden rounded-xl border border-line bg-canvas">
        {value ? (
          // تصویر آپلودی ابعاد از پیش معلومی ندارد؛ next/image اینجا سود
          // چندانی ندارد و فقط پیکربندی اضافه می‌خواهد. contain و نه cover:
          // همین پیش‌نمایش برای لوگو و بنر عریض هم هست و برش، دقیقاً همان
          // چیزی را پنهان می‌کرد که مدیر باید ببیند.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="پیش‌نمایش" className="aspect-4/3 w-full object-contain p-2" />
        ) : (
          <div className="grid aspect-4/3 place-items-center gap-2 text-xs text-muted">
            <ImageOff className="size-5" aria-hidden />
            {emptyText}
          </div>
        )}

        {pending && (
          <span className="absolute inset-0 grid place-items-center bg-surface/70">
            <Loader2 className="size-5 animate-spin text-accent" aria-hidden />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={pending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
          className="min-w-0 flex-1 text-xs text-muted file:me-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-2 file:text-xs file:text-white"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 rounded-lg border border-line p-2 text-muted transition-colors hover:border-accent/40 hover:text-accent"
            aria-label="حذف تصویر"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {error && <p className="mt-2 text-[11px] text-accent-2">{error}</p>}
      {hint && <p className="mt-2 text-[11px] leading-5 text-muted">{hint}</p>}
      <p className="mt-2 text-[11px] leading-5 text-muted">
        هر تصویری که آپلود شود به WebP تبدیل و تا {maxWidth === 2400 ? "۲۴۰۰" : "۱۶۰۰"} پیکسل
        کوچک می‌شود.
      </p>
    </div>
  );
}
