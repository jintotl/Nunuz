import { cn, TINT_GRADIENTS } from "@/lib/utils";

/**
 * Illustrated product tile. Until real photography is uploaded (Cloudinary-ready
 * in next.config), every product renders as a soft pastel gradient with a large
 * illustration — intentional placeholder art, never a broken image.
 */
export function ProductImage({
  emoji,
  tint,
  className,
  size = "text-7xl",
}: {
  emoji: string;
  tint: string;
  className?: string;
  size?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex items-center justify-center bg-gradient-to-br",
        TINT_GRADIENTS[tint] ?? TINT_GRADIENTS.mint,
        className
      )}
    >
      <span className={cn(size, "drop-shadow-sm select-none")}>{emoji}</span>
    </div>
  );
}
