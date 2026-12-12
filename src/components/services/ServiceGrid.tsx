import { pageReady, serviceHref, type Readiness } from "@/content/navigation";
import { hasDetailPage, services } from "@/content/services";
import { Card } from "@/components/ui";

// Full catalogue from services.ts (no names in page code). Cards link once the detail pages exist (Q-2.5-3).
export function ServiceGrid({ ready = pageReady, headingLevel = 2 }: { ready?: Readiness; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid gap-card sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((s) => (
        <li key={s.slug}>
          <Card
            title={s.name}
            description={s.tagline}
            image={s.image}
            headingLevel={headingLevel}
            href={ready.serviceDetails && hasDetailPage(s) ? serviceHref(s.slug) : undefined}
            linkLabel="Explore Service"
          />
        </li>
      ))}
    </ul>
  );
}
