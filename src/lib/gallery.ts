import { apiGet } from "./api";
import { countSetting, getApiBaseUrl } from "./config";
import { publishable } from "./placeholders";
import { categoryFilters, ContentUnavailableError, rememberLastGood, recallLastGood, REVALIDATE_SECONDS, type PublicImage, type ProjectLink } from "./work";

/**
 * Gallery content from the public API (5.5): published images in the manual order, the same refresh, fallback and
 * placeholder rules as Our Work (5.4).
 */

/** Q-5.0-3: default threshold (setting GALLERY_MIN_IMAGES): the Gallery goes live (page and links) with this many published images; until then it is 404. */
export const GALLERY_MIN_IMAGES = 12;
/** "Load more" step and first page size. */
export const GALLERY_STEP = 24;

export type GalleryImage = {
  id: number;
  image: PublicImage;
  credit?: string;
  category?: string;
  featured: boolean;
  project?: ProjectLink;
  placeholder: boolean;
};

type LoadOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  env?: string;
  /** Slugs of the case studies this site shows; other "View project" links are dropped (placeholders, Our Work not live). */
  shownProjects?: ReadonlySet<string>;
};

const PAGE_LIMIT = 100;

export async function loadGallery(options: LoadOptions = {}): Promise<GalleryImage[]> {
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const key = `gallery:${baseUrl}`;
  let all: GalleryImage[] = [];
  for (let page = 0; ; page++) {
    const result = await apiGet<GalleryImage>(`/gallery?page=${page}&size=${PAGE_LIMIT}`, {
      baseUrl,
      fetchImpl: options.fetchImpl,
      revalidate: REVALIDATE_SECONDS,
    });
    if (!result.ok) {
      const previous = recallLastGood<GalleryImage[]>(key);
      if (!previous) throw new ContentUnavailableError(baseUrl, "the Gallery page");
      all = previous;
      break;
    }
    all.push(...result.data);
    if (result.data.length < PAGE_LIMIT) {
      rememberLastGood(key, all);
      break;
    }
  }
  const shown = options.shownProjects;
  return publishable(all, options.env).map((i) => (i.project && shown && !shown.has(i.project.slug) ? { ...i, project: undefined } : i));
}

/** GALLERY_MIN_IMAGES (server setting), default 12. */
export const galleryMinImages = (raw: string | undefined = process.env.GALLERY_MIN_IMAGES) =>
  countSetting("GALLERY_MIN_IMAGES", raw, GALLERY_MIN_IMAGES);

export const galleryLive = (images: readonly GalleryImage[]) => images.length >= galleryMinImages();

/** Same rule as Our Work (Q-5.4-1), counted on images that have a category. */
export const galleryFilters = (images: readonly GalleryImage[]) => categoryFilters(images.map((i) => i.category));

export function selectGalleryCategory(images: GalleryImage[], category: string | undefined): { category: string | null; images: GalleryImage[] } {
  if (!category || !images.some((i) => i.category === category)) return { category: null, images };
  return { category, images: images.filter((i) => i.category === category) };
}

/** `?count=`: how many images are shown, in steps of 24 (a link that also works without JavaScript). */
export function shownCount(raw: string | undefined, total: number): number {
  const asked = Number.parseInt(raw ?? "", 10);
  const steps = Number.isFinite(asked) && asked > 0 ? Math.max(1, Math.floor(asked / GALLERY_STEP)) : 1;
  return Math.min(steps * GALLERY_STEP, total);
}
