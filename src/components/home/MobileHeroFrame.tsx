"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const INTERVAL = 5000;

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
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = images.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, n, paused]);

  const go = (d: number) => setIndex((i) => (i + d + n) % n);

  const slides = images.map((src, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src + i}
      src={src}
      alt={i === index && !children ? alt : ""}
      aria-hidden={i === index ? undefined : true}
      fetchPriority={i === 0 ? "high" : undefined}
      loading={i === 0 ? "eager" : "lazy"}
      decoding="async"
      className={cn(
        "absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ease-out",
        i === index ? "opacity-100" : "opacity-0",
      )}
    />
  ));

  const frame = (
    <div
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
