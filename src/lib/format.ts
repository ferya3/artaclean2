import type { Spec } from "@/lib/types";

const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** اعداد فارسی برای متن روان. */
export function fa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => faDigits[Number(d)]);
}

/** جداکننده‌ی هزارگان انگلیسی: 1234567 → 1,234,567 */
function group(int: string): string {
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * همان خروجی `new Intl.NumberFormat("en-US", { maximumFractionDigits })`،
 * بدون Intl.
 *
 * چرا: اولین استفاده از Intl در مرورگر داده‌های محلی ICU را بار می‌کند. در
 * پروفایل صفحه اصلی روی گوشی (CPU چهار برابر کندتر) همین حدود ۴۰ میلی‌ثانیه
 * از هیدریشن را می‌گرفت — فقط برای جداکننده‌ی هزارگان اعداد مشخصات.
 *
 * گرد کردن روی نمایش اعشاری کوتاه عدد انجام می‌شود (مثل Intl)، نه روی مقدار
 * دودویی: 1.005 → "1.01" و نه "1". با ۸۰۰ هزار عدد تصادفی و مرزی با Intl
 * مقایسه شد؛ تنها تفاوت‌ها خارج از کاربرد این سایت‌اند (اعداد ≥ 1e21، و
 * منفیِ صفرشده که اینجا "0" است و Intl "-0").
 */
function decimal(n: number, maxFractionDigits: number): string {
  if (!Number.isFinite(n)) return String(n);
  const abs = Math.abs(n);
  let text = String(abs);
  if (/e/i.test(text)) text = abs.toFixed(maxFractionDigits);
  let [int, frac = ""] = text.split(".");
  if (frac.length > maxFractionDigits) {
    const roundUp = frac.charCodeAt(maxFractionDigits) >= 53; // رقم بعدی ≥ ۵
    frac = frac.slice(0, maxFractionDigits);
    if (roundUp) {
      const digits = (int + frac).split("").map(Number);
      let k = digits.length - 1;
      while (k >= 0 && digits[k] === 9) digits[k--] = 0;
      if (k >= 0) digits[k]++;
      else digits.unshift(1);
      const all = digits.join("");
      int = all.slice(0, all.length - frac.length);
      frac = all.slice(all.length - frac.length);
    }
  }
  frac = frac.replace(/0+$/, "");
  const negative = n < 0 && /[1-9]/.test(int + frac);
  return (negative ? "-" : "") + group(int) + (frac ? "." + frac : "");
}

/**
 * اعداد مشخصات فنی لاتین و با جداکننده هزارگان می‌مانند
 * تا در جدول مقایسه tabular-nums درست بنشینند.
 */
export function num(n: number): string {
  return decimal(n, 2);
}

export function specValue(spec: Spec): string {
  if (spec.text) return spec.text;
  if (spec.value === undefined) return "—";
  return spec.unit ? `${num(spec.value)} ${spec.unit}` : num(spec.value);
}

export function toman(amount: number): string {
  return `${fa(decimal(amount, 3))} تومان`;
}

/** m² با اعداد فارسی، برای متن‌های توضیحی. */
export function area(n: number): string {
  return `${fa(decimal(n, 3))} متر مربع`;
}
