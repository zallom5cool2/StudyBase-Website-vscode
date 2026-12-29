import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/** Sleep shown as a health row — 10 hearts, full row at the target hours. */
export function Hearts({
  hours,
  target = 8,
  size = 14,
  className,
}: {
  hours: number;
  target?: number;
  size?: number;
  className?: string;
}) {
  const filled = Math.max(0, Math.min(10, Math.round((hours / target) * 10)));
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: 10 }, (_, i) => (
        <Heart
          key={i}
          size={size}
          strokeWidth={2.4}
          className={
            i < filled ? "text-redstone" : "text-[#22323d]"
          }
          fill={i < filled ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}
