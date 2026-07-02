/** Format paise → "₹1,299" (drops .00, keeps paise when present). */
export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(rupees);
}

export function discountPercent(mrpPaise: number, pricePaise: number): number {
  if (mrpPaise <= pricePaise) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

export const AGE_GROUPS = [
  { value: "0-3m", label: "0–3 Months", emoji: "👶", tint: "sky" },
  { value: "3-6m", label: "3–6 Months", emoji: "🍼", tint: "mint" },
  { value: "6-12m", label: "6–12 Months", emoji: "🧸", tint: "blush" },
  { value: "1-1.5y", label: "1–1.5 Years", emoji: "🚼", tint: "sun" },
  { value: "1.5-2y", label: "1.5–2 Years", emoji: "🎈", tint: "lav" },
  { value: "2-3y", label: "2–3 Years", emoji: "🪁", tint: "peach" },
] as const;

export function ageLabel(value: string): string {
  return AGE_GROUPS.find((a) => a.value === value)?.label ?? value;
}

/** Tint name → tailwind gradient classes for illustrated product tiles. */
export const TINT_GRADIENTS: Record<string, string> = {
  sky: "from-sky-soft to-sky",
  mint: "from-mint-soft to-mint",
  blush: "from-blush-soft to-blush",
  sun: "from-sun-soft to-sun",
  lav: "from-lav-soft to-lav",
  peach: "from-peach-soft to-peach",
};

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
