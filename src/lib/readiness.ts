import { pageReady, type Readiness } from "@/content/navigation";
import { galleryLive, loadGallery } from "./gallery";
import { loadProjects, ourWorkLive, whenAvailable } from "./work";

/**
 * Which destinations the site links to (5.6): the Phase 2 pages from `pageReady`, Our Work and Gallery from the
 * published content, by the same rules that make their pages 404 (Q-5.0-3). The reads share the 5-minute data cache.
 */
export async function siteReadiness(): Promise<Readiness> {
  const [projects, images] = await Promise.all([whenAvailable(loadProjects()), whenAvailable(loadGallery())]);
  return { ...pageReady, ourWork: ourWorkLive(projects), gallery: galleryLive(images) };
}
