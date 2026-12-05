import type { DatabaseSync } from "node:sqlite";

/**
 * مهاجرت‌های داده — هر کدام یک بار، روی دیتابیسی که از نسخه‌ی قبلی آمده.
 *
 * seed فقط هنگام ساخت دیتابیس اجرا می‌شود؛ پس هر تغییری که باید به سایتِ
 * از-قبل-بالا هم برسد (دسته‌های تازه، نام تازه‌ی برند) اینجا نوشته می‌شود و
 * نصب تازه هم پس از seed از همین‌ها رد می‌شود، تا هر دو به یک حالت برسند.
 */

/**
 * نسخه‌ی ۵: پیش‌نویس‌ها ته فهرست.
 *
 * نسخه‌ی ۳ هفت دسته و محصولاتشان را پیش‌نویس کرد ولی جایشان را نگه داشت؛ در
 * فهرست پنل لای دسته‌های فعال می‌نشستند و معلوم نبود کدام روی سایت است.
 * ترتیب فعال‌ها همان می‌ماند و پیش‌نویس‌ها بعد از آن‌ها می‌آیند.
 */
export function migrateToV5(connection: DatabaseSync) {
  const update = connection.prepare("UPDATE content SET position = ? WHERE collection = ? AND slug = ?");
  for (const collection of ["categories", "products"]) {
    const rows = connection
      .prepare("SELECT slug FROM content WHERE collection = ? ORDER BY published DESC, position, slug")
      .all(collection) as { slug: string }[];
    rows.forEach((row, index) => update.run(index, collection, row.slug));
  }
}

/**
 * نسخه‌ی ۴: بنر صفحه اصلی بدون متن. پیش‌فرض کد هم همین است، ولی روی سایتی که
 * تنظیمات صفحه اصلی را یک بار ذخیره کرده، مقدار قدیمی (روشن) در دیتابیس است.
 */
export function migrateToV4(connection: DatabaseSync) {
  const row = connection.prepare("SELECT value FROM settings WHERE key = 'home'").get() as
    | { value: string }
    | undefined;
  if (!row) return;
  let home: Record<string, unknown>;
  try {
    home = JSON.parse(row.value) as Record<string, unknown>;
  } catch {
    return;
  }
  home.heroOverlay = false;
  connection.prepare("UPDATE settings SET value = ? WHERE key = 'home'").run(JSON.stringify(home));
}

/** دسته‌بندی فروشگاه از نسخه‌ی ۳: پنج دسته، به همین ترتیب. */
const CATALOG_V3 = [
  {
    slug: "industrial-vacuum-cleaners",
    name: "جاروبرقی صنعتی",
    latin: "Industrial Vacuum Cleaners",
    group: "specialised",
    blurb: "مکش ضایعات خشک و مایع، براده و گرد و غبار در کارگاه، انبار و خط تولید.",
    filters: ["machineType", "powerSource", "area", "brand"],
  },
  {
    slug: "floor-scrubbers",
    name: "اسکرابر صنعتی",
    latin: "Scrubber Dryers",
    group: "floor",
    blurb:
      "شستشو و خشک‌کردن هم‌زمان کف در یک پاس؛ جایگزین تی و شستشوی دستی در فروشگاه، انبار، بیمارستان و سالن تولید.",
    filters: ["machineType", "powerSource", "area", "workingWidth", "brushType", "brand"],
  },
  {
    slug: "carpet-extractors",
    name: "مبل‌شوی صنعتی",
    latin: "Upholstery & Carpet Extractors",
    group: "specialised",
    blurb: "شستشوی تزریق-استخراج مبلمان، فرش و موکت در هتل، تالار، دفتر و مراکز تجاری.",
    filters: ["machineType", "powerSource", "brand"],
  },
  {
    slug: "shoe-polishers",
    name: "دستگاه واکس کفش",
    latin: "Shoe Polishers",
    group: "specialised",
    blurb: "واکس و براق‌کردن خودکار کفش برای لابی هتل، ادارات، بیمارستان و مجتمع‌های تجاری.",
    filters: ["brand"],
  },
  {
    slug: "shoe-cover-dispensers",
    name: "دستگاه کاور کفش",
    latin: "Shoe Cover Dispensers",
    group: "specialised",
    blurb:
      "پوشاندن خودکار کفش با کاور یک‌بار مصرف، بدون خم شدن و دست زدن — برای بیمارستان، آزمایشگاه، اتاق تمیز و خانه نمونه.",
    filters: ["brand"],
  },
] as const;

const OLD_BRAND = "آرتا کلین";
const NEW_BRAND = "آرتاکلین";

/**
 * نسخه‌ی ۳: فروشگاه با پنج دسته، و نام برند «آرتاکلین».
 *
 * - سه دسته‌ی ماندنی با همان slug می‌مانند (لینک محصولاتشان نمی‌شکند) و
 *   نام، نام لاتین و توضیحشان تازه می‌شود؛ عکس و هر چیزی که مدیر گذاشته
 *   دست نمی‌خورد. دو دسته‌ی تازه اضافه می‌شوند.
 * - بقیه‌ی دسته‌ها و محصولاتشان پاک نمی‌شوند، فقط «پیش‌نویس» می‌شوند: از
 *   سایت پنهان‌اند و از پنل برگشت‌پذیر.
 * - «آرتا کلین» در همه‌ی محتوا و تنظیمات ذخیره‌شده «آرتاکلین» می‌شود.
 */
export function migrateToV3(connection: DatabaseSync) {
  const read = connection.prepare("SELECT data FROM content WHERE collection = 'categories' AND slug = ?");
  const update = connection.prepare(
    "UPDATE content SET data = ?, position = ?, published = 1 WHERE collection = 'categories' AND slug = ?",
  );
  const insert = connection.prepare(
    "INSERT INTO content (collection, slug, data, position, published) VALUES ('categories', ?, ?, ?, 1)",
  );

  CATALOG_V3.forEach((category, position) => {
    const row = read.get(category.slug) as { data: string } | undefined;
    if (row) {
      let current: Record<string, unknown> = {};
      try {
        current = JSON.parse(row.data) as Record<string, unknown>;
      } catch {
        // داده‌ی خراب: با تعریف تازه جایگزین می‌شود.
      }
      update.run(JSON.stringify({ ...current, ...category, filters: [...category.filters] }), position, category.slug);
    } else {
      insert.run(category.slug, JSON.stringify({ ...category, filters: [...category.filters] }), position);
    }
  });

  const keep = CATALOG_V3.map((c) => c.slug);
  const marks = keep.map(() => "?").join(", ");
  connection
    .prepare(`UPDATE content SET published = 0 WHERE collection = 'categories' AND slug NOT IN (${marks})`)
    .run(...keep);
  connection
    .prepare(
      `UPDATE content SET published = 0
       WHERE collection = 'products' AND json_extract(data, '$.category') NOT IN (${marks})`,
    )
    .run(...keep);

  // نام برند. replace روی متن JSON امن است: نام فقط درون رشته‌ها می‌آید.
  connection
    .prepare("UPDATE content SET data = replace(data, ?, ?) WHERE instr(data, ?) > 0")
    .run(OLD_BRAND, NEW_BRAND, OLD_BRAND);
  connection
    .prepare("UPDATE settings SET value = replace(value, ?, ?) WHERE instr(value, ?) > 0")
    .run(OLD_BRAND, NEW_BRAND, OLD_BRAND);
}
