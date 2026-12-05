import path from "node:path";

/**
 * مسیر فایل دیتابیس و پوشه داده — جدا از client.ts تا ماژول‌های سبک (مثل
 * route سرو تصاویر) بتوانند مسیر را بدانند بی‌آنکه seed و migrationها و
 * اتصال SQLite را بار کنند.
 *
 * فایل دیتابیس عمداً بیرون از پوشه پروژه قابل تنظیم است (DATABASE_PATH):
 * اگر داخل .next یا public بماند، یک build یا deploy آن را پاک می‌کند.
 */
export const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "artaclean.db");

/**
 * پوشه داده زمان اجرا — کنار فایل دیتابیس.
 * تصاویر آپلودی هم همین‌جا می‌روند تا دیتابیس و رسانه با هم پشتیبان‌گیری و
 * جابه‌جا شوند و هیچ‌کدام با یک deploy از بین نروند.
 */
export const DATA_DIR = path.dirname(DB_PATH);
