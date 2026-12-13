import Image from "next/image";
import Link from "next/link";
import { cx } from "@/components/ui/cx";

// Interim wordmark cropped from the supplied raster logo (Q-2.1-1). Replace with the vector lockup when supplied.
// The navy "EXP" needs a light background: only place it on white/ivory.
// preload: only above the fold (header, menu); the footer copy loads lazily.
export function Logo({ className, onClick, preload = true }: { className?: string; onClick?: () => void; preload?: boolean }) {
  return (
    <Link href="/" aria-label="ExpoSphere – home" onClick={onClick} className={cx("inline-flex shrink-0 items-center", className)}>
      <Image src="/brand/logo-wordmark.png" alt="" width={653} height={192} preload={preload} className="h-9 w-auto lg:h-10" />
    </Link>
  );
}
