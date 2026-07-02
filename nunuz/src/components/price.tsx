import { formatINR, discountPercent } from "@/lib/utils";

export function Price({ pricePaise, mrpPaise }: { pricePaise: number; mrpPaise: number }) {
  const off = discountPercent(mrpPaise, pricePaise);
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className="font-display text-lg font-bold text-ink">{formatINR(pricePaise)}</span>
      {off > 0 && (
        <>
          <span className="text-sm text-ink-faint line-through">{formatINR(mrpPaise)}</span>
          <span className="rounded-full bg-mint-soft px-2 py-0.5 text-xs font-semibold text-mint-deep">
            {off}% off
          </span>
        </>
      )}
    </div>
  );
}
