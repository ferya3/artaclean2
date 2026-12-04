/**
 * آیکون‌های نوار مزایا.
 *
 * کلید در تنظیمات ذخیره می‌شود و نگاشت به آیکون واقعی در
 * src/components/ui/HighlightIcon.tsx است. این فایل جدا و بدون React است تا
 * فرم پنل (سمت سرور) بتواند فهرست گزینه‌ها را بدون بار کردن آیکون‌ها بخواند.
 */
export const HIGHLIGHT_ICONS = [
  "truck",
  "shield",
  "headset",
  "wrench",
  "award",
  "clock",
  "lock",
  "sparkles",
  "phone",
] as const;

export type HighlightIconKey = (typeof HIGHLIGHT_ICONS)[number];

export const HIGHLIGHT_ICON_OPTIONS: { value: HighlightIconKey; label: string }[] = [
  { value: "truck", label: "کامیون — ارسال و تحویل" },
  { value: "shield", label: "سپر — گارانتی و ضمانت" },
  { value: "headset", label: "هدست — پشتیبانی و مشاوره" },
  { value: "wrench", label: "آچار — سرویس و تعمیر" },
  { value: "award", label: "مدال — کیفیت و اصالت" },
  { value: "clock", label: "ساعت — سرعت و پاسخ‌گویی" },
  { value: "lock", label: "قفل — امنیت" },
  { value: "sparkles", label: "درخشش — نظافت" },
  { value: "phone", label: "تلفن — تماس" },
];
