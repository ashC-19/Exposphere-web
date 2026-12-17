import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { Container } from "@/components/ui";
import { CaseStudy } from "@/components/work/CaseStudy";
import { loadPreview } from "@/lib/work";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ token?: string | string[] }> };

// A signed draft from the admin (30 minutes): rendered on every request, never cached or indexed. The
// X-Robots-Tag header is set in next.config.ts.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Preview", robots: { index: false, follow: false } };
}

export default async function PreviewPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const project = token ? await loadPreview(slug, token) : null;
  if (!project) notFound();
  return (
    <>
      <div role="status" className="border-b-2 border-gold bg-ivory">
        <Container className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-small text-midnight">
          <Eye aria-hidden="true" size={18} strokeWidth={1.75} />
          <strong className="font-semibold">Preview — not published</strong>
          <span>Only people with this link can see this draft. The link stops working after 30 minutes.</span>
        </Container>
      </div>
      <CaseStudy project={project} preview />
    </>
  );
}
