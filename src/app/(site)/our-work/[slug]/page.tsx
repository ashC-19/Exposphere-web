import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/work/CaseStudy";
import { loadProject, loadProjects, mediaUrl, neighbours, ourWorkLive, projectHref } from "@/lib/work";

type Props = { params: Promise<{ slug: string }> };

// Generated from the public API, refreshed at most every 5 minutes (Q-5.4-2; = REVALIDATE_SECONDS). A project
// published later is generated on its first visit. If the backend fails during a refresh the last good page stays;
// a build without the backend stops with a clear message.
export const revalidate = 300;

export async function generateStaticParams() {
  const projects = await loadProjects();
  return ourWorkLive(projects) ? projects.map((p) => ({ slug: p.slug })) : [];
}

async function load(params: Props["params"]) {
  const { slug } = await params;
  if (!ourWorkLive(await loadProjects())) notFound(); // Q-5.0-3
  const project = await loadProject(slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await load(params);
  const title = project.seoTitle || project.title;
  const description = project.seoDescription || project.shortDescription;
  return {
    title,
    description,
    alternates: { canonical: projectHref(project.slug) },
    openGraph: { title, description, images: project.cover ? [{ url: mediaUrl(project.cover.url), alt: project.cover.alt }] : [] },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const project = await load(params);
  // Previous / next among the projects this build shows, so they never point at a hidden placeholder.
  return <CaseStudy project={{ ...project, ...neighbours(await loadProjects(), project.slug) }} />;
}
