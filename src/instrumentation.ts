/**
 * یک بار هنگام بالا آمدن سرور Next اجرا می‌شود.
 *
 * فقط گرم کردن سرور بعد از هر ری‌استارت (deploy، کرش، ریبوت): توضیح کامل در
 * src/lib/warmup.ts. نه هنگام build، نه در حالت dev؛ با WARMUP=0 خاموش.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.WARMUP === "0") return;
  const { warmUp } = await import("@/lib/warmup");
  // منتظرش نمی‌مانیم: سرور باید بی‌درنگ درخواست واقعی بپذیرد.
  void warmUp();
}
