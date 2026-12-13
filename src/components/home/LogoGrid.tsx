import Image from "next/image";
import type { ClientLogo } from "@/content/trust";

/** Static logo grid (no movement): 2 per row on mobile, 3 from 640 px, 6 from 1024 px. Proportions preserved. */
export function LogoGrid({ logos }: { logos: readonly ClientLogo[] }) {
  return (
    <ul aria-label="Clients" className="grid grid-cols-2 gap-card sm:grid-cols-3 lg:grid-cols-6">
      {logos.map((l) => (
        <li key={l.name} className="flex h-20 items-center justify-center rounded-card border border-midnight/10 px-4">
          <Image src={l.src} alt={l.name} width={l.width} height={l.height} className="h-auto max-h-12 w-full max-w-[160px] object-contain" />
        </li>
      ))}
    </ul>
  );
}
