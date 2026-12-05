/**
 * عکس‌های پیش‌فرض کارت دسته‌ها (فقط وقتی مدیر هنوز عکسی نگذاشته).
 *
 * از Unsplash، با مجوز Unsplash (استفاده تجاری آزاد، بدون نیاز به ذکر منبع).
 * فایل‌ها در public/stock با شناسه خود عکس در Unsplash ذخیره شده‌اند
 * (https://unsplash.com/photos/<شناسه>) و از خود سایت سرو می‌شوند، نه از
 * سرور Unsplash — که از ایران همیشه در دسترس نیست.
 *
 * ترتیب اولویت عکس هر کارت: عکس دسته از پنل، عکس محصولات همان دسته، بعد
 * این‌ها.
 */

export type StockScene = { src: string; alt: string };

const s = (id: string, alt: string): StockScene => ({ src: `/stock/${id}.webp`, alt });

const LOBBY = s("1603712725038-e9334ae8f39f", "نظافت کف لابی یک ساختمان اداری");
const OFFICE_FLOOR = s("1497366216548-37526070297c", "کف براق و تمیز یک فضای اداری بزرگ");
const AISLE = s("1553413077-190dd305871c", "راهروی بلند یک انبار با قفسه‌های پر");
const WAREHOUSE = s("1586528116311-ad8dd3c8310d", "سالن بزرگ یک مرکز توزیع و انبار");
const YARD = s("1565793298595-6a879b1d9492", "محوطه بارگیری کامیون‌ها از بالا");
const FACTORY = s("1567789884554-0b844b597180", "خط تولید خودرو در یک کارخانه");
const VACUUM = s("1527515637462-cff94eecc1ac", "جاروبرقی روی موکت پر از خرده‌کاغذ");
const CAR_WASH = s("1520340356584-f9917d1eea6f", "شستشوی خودرو با کارواش فشار بالا");
const LOUNGE = s("1595846519845-68e298c2edd8", "سالن با مبلمان و فرش");
const KITCHEN = s("1556911220-bff31c812dba", "آشپزخانه تمیز و روشن");
const BATHROOM = s("1584622650111-993a426fbf0a", "سرویس بهداشتی تمیز با دیوارهای کاشی");
const ROBOT = s("1558317374-067fb5f30001", "ربات نظافت روی فرش");
const SPRAY = s("1563453392212-326f5e854473", "بطری اسپری شوینده در دست");
const SPRAY_2 = s("1628177142898-93e36e4e3a50", "اسپری ضدعفونی‌کننده با دستکش");
const GLOVES = s("1585421514738-01798e348b17", "دستکش‌های نظافت");
const WIPING = s("1581578731548-c64695cc6952", "نظافت پنجره با دستکش و ماسک");

const BY_CATEGORY: Record<string, StockScene[]> = {
  "floor-scrubbers": [LOBBY, OFFICE_FLOOR, AISLE],
  "industrial-vacuum-cleaners": [VACUUM, FACTORY, WAREHOUSE],
  sweepers: [WAREHOUSE, AISLE, YARD],
  "pressure-washers": [CAR_WASH, YARD, FACTORY],
  "carpet-extractors": [LOUNGE, VACUUM],
  "single-disc-machines": [OFFICE_FLOOR, LOBBY],
  "steam-cleaners": [KITCHEN, BATHROOM],
  "robotic-cleaning": [ROBOT, OFFICE_FLOOR],
  "cleaning-chemicals": [SPRAY, SPRAY_2],
  accessories: [GLOVES, WIPING],
  // دسته‌های فروشگاه از نسخه‌ی ۳ — ورودی ساختمان و بهداشت.
  "shoe-polishers": [LOBBY, OFFICE_FLOOR],
  "shoe-cover-dispensers": [WIPING, BATHROOM],
};

/**
 * عکس‌های پیش‌فرض بنر موبایل: بنر همیشه سه عکس دارد و جای خالی آن‌هایی که
 * مدیر نگذاشته با این‌ها پر می‌شود.
 */
// انبار اول: عکس لابی، عکس اول کادر اسکرابر درست زیر بنر هم هست.
export const HERO_STOCK: string[] = [WAREHOUSE.src, FACTORY.src, LOBBY.src];

/** عکس پیش‌فرض بالای «محصولات منتخب» روی موبایل. */
export const FEATURED_STOCK: string = OFFICE_FLOOR.src;

/** دسته‌ای که بعداً در پنل اضافه شود و عکس نداشته باشد. */
const FALLBACK: StockScene[] = [LOBBY, WAREHOUSE, WIPING];

export function stockScenes(categorySlug: string): StockScene[] {
  return BY_CATEGORY[categorySlug] ?? FALLBACK;
}
