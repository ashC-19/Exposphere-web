import Image from "next/image";
import Link from "next/link";
import { cx } from "@/components/ui/cx";

// Interim wordmarks cropped from the supplied raster logo (Q-2.1-1). Replace with the vector lockup when supplied.
// light: navy "EXP", for white/ivory. dark: "EXP" recoloured to Warm Ivory (Batch 16, owner-approved), for navy.
const SRC = { light: "/brand/logo-wordmark.png", dark: "/brand/logo-wordmark-dark.png" } as const;

// preload: only above the fold (header, menu); the footer copy loads lazily.
export function Logo({
  className,
  onClick,
  preload = true,
  tone = "light",
}: {
  className?: string;
  onClick?: () => void;
  preload?: boolean;
  tone?: keyof typeof SRC;
}) {
  return (
    <Link href="/" aria-label="ExpoSphere – home" onClick={onClick} className={cx("inline-flex shrink-0 items-center", className)}>
      <Image src={SRC[tone]} alt="" width={653} height={192} preload={preload} className="h-9 w-auto lg:h-10" />
    </Link>
  );
}
