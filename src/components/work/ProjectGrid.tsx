import { Card } from "@/components/ui";
import { categoryName, mediaUrl, projectHref, type ProjectCard } from "@/lib/work";

/** Image-led project cards (cover 4:3, category, title, short description, View Project). One Tab stop per card. */
export function ProjectGrid({ projects, label = "Projects", headingLevel = 2 }: { projects: ProjectCard[]; label?: string; headingLevel?: 2 | 3 }) {
  return (
    <ul aria-label={label} className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
      {projects
        .filter((p) => p.cover)
        .map((p) => (
          <li key={p.slug}>
            <Card
              title={p.title}
              eyebrow={categoryName(p.category)}
              description={p.shortDescription}
              image={{ src: mediaUrl(p.cover!.url), alt: p.cover!.alt, placeholder: p.placeholder }}
              href={projectHref(p.slug)}
              linkLabel="View Project"
              headingLevel={headingLevel}
            />
          </li>
        ))}
    </ul>
  );
}
