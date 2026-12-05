"use client";

import {
  GraduationCap,
  Headset,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { fa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useInView } from "@/lib/use-in-view";

/**
 * «چرا ما» روی موبایل — به شکل بخش «از خاک تا سازه» سایت کیان‌بهساز
 * (process.blade.php و alpine/feature-carousel.js در ریپوی kian).
 *
 * دو پانل کنار هم: سمت راست پانل رنگی با چرخی عمودی از عنوان‌ها — عنوان
 * فعال سفید و وسط، بقیه بالا و پایینش که هر پله ۲۵٪ کم‌رنگ‌تر می‌شوند —
 * و سمت چپ پانل سفید با شماره، عنوان و توضیح کوتاه همان عنوان. هر ۳.۴
 * ثانیه یک پله جلو؛ لمس هر عنوان آن را (همیشه رو به جلو) به وسط می‌آورد؛
 * لمس پانل سفید یک پله جلو. چرخ با همان فنر ۱۳۵۰ میلی‌ثانیه‌ای کیان
 * می‌چرخد (globals.css، .tw-chip).
 *
 * کیان ده مرحله دارد و ما پنج مزیت: با پنج عنوان، عنوانی که از ته چرخ به
 * سر آن می‌پرد هنوز نیمه‌پیدا بود و از جلوی چشم رد می‌شد. پس فهرست روی چرخ
 * دو بار می‌آید (ده پله) تا پرش در جای کاملاً محوشده رخ دهد.
 */

// پله‌ی چرخ؛ با کوتاه شدن پانل (۸۰٪) کمی فشرده‌تر تا همان تعداد عنوان دیده شود.
const ITEM_H = 46;
const AUTOPLAY_MS = 3400;
const ICONS: LucideIcon[] = [Headset, ShieldCheck, Wrench, PackageCheck, GraduationCap, Truck];

export default function TrustWheel({ items }: { items: { title: string; body: string }[] }) {
  const len = items.length;
  const count = len > 0 && len < 8 ? len * 2 : len;
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [kick, setKick] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // هر بار از نو زمان‌بندی می‌شود: وقتی کاربر خودش عنوانی را می‌زند، نباید
  // یک لحظه بعد چرخ زیر دستش جلو برود.
  useEffect(() => {
    // فقط وقتی دیده می‌شود (useInView) — چرخ پایین صفحه است.
    if (reduced || paused || !inView || count < 2) return;
    const id = window.setInterval(() => setStep((s) => s + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused, inView, count, kick]);

  const index = count ? ((step % count) + count) % count : 0;
  const current = len ? index % len : 0;

  /** فاصله‌ی علامت‌دار تا پله‌ی فعال، در بازه‌ی [−n/2، n/2). */
  const offset = useCallback(
    (i: number) => {
      const half = count / 2;
      return ((((i - index + half) % count) + count) % count) - half;
    },
    [count, index],
  );

  /** همیشه رو به جلو، مثل کیان: چرخ یک جهت دارد. */
  const select = (i: number) => {
    const ahead = (i - index + count) % count;
    if (ahead) setStep((s) => s + ahead);
    setKick((k) => k + 1);
  };

  if (len === 0) return null;

  return (
    <div
      ref={rootRef}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // پانل آبی ۴۳٪ (۲۰٪ باریک‌تر از نسخه‌ی اول) تا جای نوشته بیشتر بماند.
      className="grid grid-cols-[43%_57%] overflow-hidden rounded-[2rem] border border-line"
    >
      {/* چرخ عنوان‌ها */}
      <div className="relative h-[16.8rem] bg-accent">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(90% 60% at 30% 0%, rgb(255 255 255 / 0.16), transparent 70%)" }}
          aria-hidden
        />
        <div role="tablist" aria-label="چرا ما" aria-orientation="vertical" className="tw-wheel absolute inset-0 flex items-center">
          {Array.from({ length: count }, (_, i) => {
            const item = items[i % len];
            const d = offset(i);
            const active = d === 0;
            const Icon = ICONS[(i % len) % ICONS.length];
            return (
              <div
                key={i}
                className="tw-chip absolute inset-x-0 flex"
                style={{
                  height: ITEM_H,
                  transform: `translateY(${d * ITEM_H}px)`,
                  opacity: Math.max(0, 1 - Math.abs(d) * 0.25),
                  zIndex: active ? 10 : 1,
                  pointerEvents: Math.abs(d) >= 3 ? "none" : "auto",
                }}
                aria-hidden={i >= len ? true : undefined}
              >
                {/* بدون قاب دور عنوان، راست‌چین: پانل باریک است و قاب جای متن را
                    می‌گرفت. عنوان فعال سفید و پررنگ، بقیه کم‌رنگ؛ عنوان بلند
                    دو خط می‌شود. */}
                <div className="flex h-full flex-1 items-center justify-start ps-4 pe-2">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    tabIndex={active && i < len ? 0 : -1}
                    onClick={() => select(i)}
                    className={cn(
                      "flex max-w-full items-center gap-2 text-start transition-colors duration-500",
                      active ? "text-white" : "text-white/55",
                    )}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                    <span
                      className={cn(
                        "line-clamp-2 text-[12.5px] leading-[1.4]",
                        active ? "font-extrabold" : "font-semibold",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* شرح کوتاه عنوان فعال؛ همه روی هم در یک خانه‌ی grid تا ارتفاع نپرد. */}
      <div
        role="tabpanel"
        aria-live="polite"
        onClick={() => select(index + 1)}
        className="relative grid cursor-pointer items-center bg-surface p-4"
      >
        {items.map((item, k) => (
          <div
            key={item.title}
            className="col-start-1 row-start-1 transition-opacity duration-500"
            style={{ opacity: k === current ? 1 : 0 }}
            aria-hidden={k !== current}
          >
            <span className="block text-2xl font-black text-accent">
              {"۰" + fa(k + 1)}
            </span>
            <p className="mt-2 text-[15px] font-extrabold leading-6">{item.title}</p>
            <p className="mt-2 text-[13px] leading-6 text-muted">{item.body}</p>
          </div>
        ))}
        <div className="absolute inset-x-4 bottom-4 flex gap-1" aria-hidden>
          {items.map((item, k) => (
            <span
              key={item.title}
              className={cn("h-1 flex-1 rounded-full transition-colors duration-500", k === current ? "bg-accent" : "bg-line")}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
