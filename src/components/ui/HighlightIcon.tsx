import {
  Award,
  Clock,
  Headset,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { HighlightIconKey } from "@/lib/highlight-icons";

const ICONS: Record<HighlightIconKey, LucideIcon> = {
  truck: Truck,
  shield: ShieldCheck,
  headset: Headset,
  wrench: Wrench,
  award: Award,
  clock: Clock,
  lock: Lock,
  sparkles: Sparkles,
  phone: Phone,
};

/** کلید ناشناس (مثلاً از تنظیمات قدیمی) به سپر برمی‌گردد، نه خطا. */
export default function HighlightIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as HighlightIconKey] ?? ShieldCheck;
  return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}
