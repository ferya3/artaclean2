"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { srcSetFor } from "@/lib/responsive";
import { useInView } from "@/lib/use-in-view";
import { cn } from "@/lib/utils";

const INTERVAL = 5000;

/**
 * گیف شفاف ۱×۱ — منبع <picture> برای عرض دسکتاپ. قاب موبایل روی دسکتاپ
 * display:none است ولی مرورگر عکسِ پنهان را هم دانلود می‌کند؛ با این منبع
 * فقط همین چند بایت را می‌گیرد.
 */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * قاب بنر موبایل با تا سه عکس.
 *
 * عکس‌ها روی هم‌اند و با محو شدن عوض می‌شوند (هر پنج ثانیه، یا با کشیدن
 * انگشت به چپ و راست). محو شدن فقط opacity است — روی گوشی ارزان‌ترین
 * انیمیشن ممکن. متن و دکمه از سرور به‌صورت children می‌آیند و ثابت
 * می‌مانند. با prefers-reduced-motion عکس‌ها خودبه‌خود عوض نمی‌شوند.
 */
export default function MobileHeroFrame({
  images,
  alt,
  link,
  children,
}: {
  images: string[];
  alt: string;
  /** وقتی متن روی بنر نیست، کل قاب لینک می‌شود. */
  link?: string;
  children?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // عکس‌های دوم و سوم تا بعد از رنگ‌آمیزی صفحه دانلود نمی‌شوند: با عکس اول
  // (LCP) سر پهنای باند رقابت نکنند. نوبت اولِ تعویض هم پنج ثانیه بعد است.
  const [rest, setRest] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  // بعد از اسکرول به پایین، عکس‌های بنر پشت صحنه عوض نمی‌شوند.
  const inView = useInView(frameRef, 0.2);
  const n = images.length;

  useEffect(() => {
    if (n < 2) return;
    const go = () => setRest(true);
    if (document.readyState === "complete") {
      const id = window.setTimeout(go, 1200);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [n]);

  useEffect(() => {
    if (n < 2 || paused || !rest || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, n, paused, rest, inView]);

  const go = (d: number) => {
    setRest(true);
    setIndex((i) => (i + d + n) % n);
  };

  const slides = images.map((src, i) =>
    i > 0 && !rest ? null : (
      <picture key={src + i}>
        <source media="(min-width: 640px)" srcSet={BLANK} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          srcSet={srcSetFor(src)}
          sizes="calc(100vw - 32px)"
          alt={i === index && !children ? alt : ""}
          aria-hidden={i === index ? undefined : true}
          fetchPriority={i === 0 ? "high" : "low"}
          loading="eager"
          decoding="async"
          className={cn(
            "absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ease-out",
            i === index ? "opacity-100" : "opacity-0",
          )}
        />
      </picture>
    ),
  );

  const frame = (
    <div
      ref={frameRef}
      className="relative isolate aspect-[8/5] overflow-hidden rounded-2xl bg-deep"
      style={{ touchAction: n > 1 ? "pan-y" : undefined }}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s || n < 2) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.2) {
          // راست‌به‌چپ: کشیدن به راست، عکس بعدی را از چپ می‌آورد.
          go(dx > 0 ? 1 : -1);
          setPaused(true);
        }
      }}
    >
      {slides}
      {children}
      {n > 1 && (
        <div className="absolute bottom-3 end-4 flex gap-1">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`عکس ${i + 1} از ${n}`}
              aria-current={i === index}
              onClick={(e) => {
                e.preventDefault();
                setRest(true);
                setIndex(i);
                setPaused(true);
              }}
              className="grid size-5 place-items-center"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full bg-white transition-all duration-300",
                  i === index ? "w-4 opacity-100" : "w-1.5 opacity-55",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return link ? (
    <Link href={link} className="block">
      {frame}
    </Link>
  ) : (
    frame
  );
}
