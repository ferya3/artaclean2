"use client";

import Counter from "@/components/motion/Counter";
import { useSpecRatio } from "@/components/providers/SiteData";
import type { Spec } from "@/lib/types";

/**
 * نوار KPI صفحه محصول.
 * Motion اینجا کارکرد دارد نه تزئین: شمارش عدد از صفر، نگاه را روی همان چهار
 * عددی نگه می‌دارد که تصمیم خرید صنعتی را می‌سازند؛ و نوار زیر هر عدد، جایگاه
 * آن را در مقیاس کل کاتالوگ نشان می‌دهد.
 */
export default function KpiStrip({ kpis }: { kpis: Spec[] }) {
  const ratioOf = useSpecRatio();

  return (
    <div className="grid gap-px overflow-hidden rounded-xl2 border border-line bg-line grid-cols-2 lg:grid-cols-4">
      {kpis.map((spec) => {
        const ratio = ratioOf(spec.key, spec.value);
        return (
          <div key={spec.key} className="group bg-surface px-4 py-5 transition-colors hover:bg-canvas sm:px-6 sm:py-9">
            {spec.value !== undefined ? (
              <p className="text-2xl font-black tracking-tight sm:text-5xl">
                <Counter
                  to={spec.value}
                  className="num bg-linear-to-bl from-ink to-ink/55 bg-clip-text text-transparent"
                />
                {spec.unit && <span className="ms-1 text-xs font-bold text-accent sm:ms-1.5 sm:text-base">{spec.unit}</span>}
              </p>
            ) : (
              <p className="text-lg font-black tracking-tight sm:text-2xl">{spec.text}</p>
            )}

            <p className="mt-2 text-xs text-muted sm:mt-3">{spec.label}</p>

            {ratio !== null && (
              <div className="spec-bar mt-3 sm:mt-4">
                <span style={{ width: `${Math.max(8, Math.min(100, ratio * 100))}%` }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
