import { services } from "@/content/services";
import { apiGet, type ApiResult } from "./api";
import { countSetting, getApiBaseUrl } from "./config";
import { publishable } from "./placeholders";

/**
 * Our Work content from the public API (5.4). Published projects only; placeholder records never reach a production
 * build (X-3). Pages refresh at most every 5 minutes (Q-5.4-2). When the backend fails during a refresh, the last
 * good data keeps being served; with none, a clear error stops the build or the request (never a blank page).
 */

export const REVALIDATE_SECONDS = 300;
/** Q-5.0-3: default threshold (setting OUR_WORK_MIN_PROJECTS): Our Work goes live (pages and links) with this many published projects; until then its pages are 404. */
export const OUR_WORK_MIN_PROJECTS = 3;
export const PAGE_SIZE = 12;
/** Q-5.4-1: filters from this many published projects… */
export const FILTER_MIN_PROJECTS = 9;
/** …when at least FILTER_MIN_CATEGORIES categories each have FILTER_MIN_PER_CATEGORY of them. */
export const FILTER_MIN_CATEGORIES = 2;
export const FILTER_MIN_PER_CATEGORY = 3;

export type PublicImage = { url: string; width: number; height: number; alt: string; caption?: string };
export type ProjectLink = { slug: string; title: string };

export type ProjectCard = {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  cover?: PublicImage;
  clientName?: string;
  location?: string;
  eventDate?: string;
  featured: boolean;
  placeholder: boolean;
};

export type ProjectDetail = ProjectCard & {
  overview?: string;
  challenge?: string;
  approach?: string;
  execution?: string;
  outcome?: string;
  images: PublicImage[];
  services: string[];
  seoTitle?: string;
  seoDescription?: string;
  related: ProjectCard[];
  previous?: ProjectLink;
  next?: ProjectLink;
};

type LoadOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  /** Defaults to NODE_ENV (placeholder filter). */
  env?: string;
};

export class ContentUnavailableError extends Error {
  constructor(baseUrl: string, pages = "the Our Work pages") {
    super(`The content API (${baseUrl}) could not be reached for ${pages}.`);
    this.name = "ContentUnavailableError";
  }
}

/**
 * For pages that only add content from the API (navigation, homepage, contact, 5.6): an unreachable backend with no
 * last good copy means "nothing to show", never a broken page. The Our Work and Gallery pages themselves still fail.
 */
export async function whenAvailable<T>(load: Promise<T[]>): Promise<T[]> {
  try {
    return await load;
  } catch (error) {
    if (error instanceof ContentUnavailableError) return [];
    throw error;
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PAGE_LIMIT = 100;

// Last good answers, per server process: served when a refresh fails (TC-5.4-06).
const lastGood = new Map<string, unknown>();

/** For tests. */
export function forgetLastGood() {
  lastGood.clear();
}

export function rememberLastGood(key: string, value: unknown) {
  lastGood.set(key, value);
}

export function recallLastGood<T>(key: string): T | undefined {
  return lastGood.has(key) ? (lastGood.get(key) as T) : undefined;
}

function fallback<T>(key: string, baseUrl: string): T {
  if (lastGood.has(key)) return lastGood.get(key) as T;
  throw new ContentUnavailableError(baseUrl);
}

const isNotFound = (result: ApiResult<unknown>) => !result.ok && result.error.kind === "http" && result.error.status === 404;

/** Every published project, in the manual order. */
export async function loadProjects(options: LoadOptions = {}): Promise<ProjectCard[]> {
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const key = `projects:${baseUrl}`;
  const all: ProjectCard[] = [];
  for (let page = 0; ; page++) {
    const result = await apiGet<ProjectCard>(`/projects?page=${page}&size=${PAGE_LIMIT}`, {
      baseUrl,
      fetchImpl: options.fetchImpl,
      revalidate: REVALIDATE_SECONDS,
    });
    if (!result.ok) return publishable(fallback<ProjectCard[]>(key, baseUrl), options.env);
    all.push(...result.data);
    if (result.data.length < PAGE_LIMIT) break;
  }
  lastGood.set(key, all);
  return publishable(all, options.env);
}

/** One published case study, or null when there is none at this address. */
export async function loadProject(slug: string, options: LoadOptions = {}): Promise<ProjectDetail | null> {
  if (!SLUG.test(slug)) return null;
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const key = `project:${baseUrl}:${slug}`;
  const result = await apiGet<ProjectDetail>(`/projects/${slug}`, {
    baseUrl,
    fetchImpl: options.fetchImpl,
    revalidate: REVALIDATE_SECONDS,
  });
  let project: ProjectDetail | null;
  if (result.ok) {
    project = result.data[0] ?? null;
    lastGood.set(key, project);
  } else if (isNotFound(result)) {
    lastGood.delete(key);
    return null;
  } else {
    project = fallback<ProjectDetail | null>(key, baseUrl);
  }
  if (!project) return null;
  return publishable([project], options.env).length === 1 ? withPublishableRelated(project, options.env) : null;
}

function withPublishableRelated(project: ProjectDetail, env?: string): ProjectDetail {
  return { ...project, related: publishable(project.related ?? [], env) };
}

/** A draft for a signed preview link (never cached); null when the link is invalid or expired. */
export async function loadPreview(slug: string, token: string, options: Omit<LoadOptions, "env"> = {}): Promise<ProjectDetail | null> {
  if (!SLUG.test(slug) || !token) return null;
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const result = await apiGet<ProjectDetail>(`/preview/projects/${slug}?token=${encodeURIComponent(token)}`, {
    baseUrl,
    fetchImpl: options.fetchImpl,
    noStore: true,
  });
  if (result.ok) return result.data[0] ?? null;
  if (isNotFound(result)) return null;
  throw new ContentUnavailableError(baseUrl);
}

/** Media paths from the API are relative to its origin. */
export function mediaUrl(url: string, baseUrl: string = getApiBaseUrl()): string {
  return url.startsWith("/") ? `${baseUrl}${url}` : url;
}

export const categoryName = (slug: string) => services.find((s) => s.slug === slug)?.name ?? slug;

export type CategoryFilter = { slug: string; name: string; count: number };

/**
 * Q-5.4-1: no filters until the catalogue is big enough (9 items, 2 categories with 3 or more); then every category
 * that has items, most first, then in service order. Items without a category count only towards the total.
 */
export function categoryFilters(categories: readonly (string | undefined)[]): CategoryFilter[] {
  const counts = new Map<string, number>();
  for (const c of categories) if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  const big = [...counts.values()].filter((n) => n >= FILTER_MIN_PER_CATEGORY).length;
  if (categories.length < FILTER_MIN_PROJECTS || big < FILTER_MIN_CATEGORIES) return [];
  return services
    .filter((s) => counts.has(s.slug))
    .map((s) => ({ slug: s.slug, name: s.name, count: counts.get(s.slug)! }))
    .sort((a, b) => b.count - a.count);
}

export const filterCategories = (projects: readonly ProjectCard[]) => categoryFilters(projects.map((p) => p.category));

/** `?category=`: a known category filters; anything else shows all projects (no error). */
export function selectCategory(projects: ProjectCard[], category: string | undefined): { category: string | null; projects: ProjectCard[] } {
  if (!category || !projects.some((p) => p.category === category)) return { category: null, projects };
  return { category, projects: projects.filter((p) => p.category === category) };
}

export function paginate<T>(items: readonly T[], raw: string | undefined, size = PAGE_SIZE): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const asked = Number.parseInt(raw ?? "1", 10);
  const page = Number.isFinite(asked) ? Math.min(Math.max(asked, 1), pages) : 1;
  return { items: items.slice((page - 1) * size, page * size), page, pages };
}

export type TextBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

/** Plain-text case-study fields: a blank line starts a paragraph; lines starting "- " form a list. Never HTML. */
export function textBlocks(text: string | undefined | null): TextBlock[] {
  if (!text) return [];
  const blocks: TextBlock[] = [];
  for (const chunk of text.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim() !== "");
    if (lines.length === 0) continue;
    if (lines.every((l) => /^\s*- /.test(l))) {
      blocks.push({ type: "ul", items: lines.map((l) => l.replace(/^\s*- /, "").trim()) });
    } else {
      blocks.push({ type: "p", text: lines.map((l) => l.trim()).join("\n") });
    }
  }
  return blocks;
}

const monthYear = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

/** The snapshot grid: only the facts that are filled in. */
export function snapshot(project: ProjectCard): { label: string; value: string }[] {
  const facts = [
    { label: "Category", value: categoryName(project.category) },
    { label: "Client", value: project.clientName },
    { label: "Location", value: project.location },
    { label: "Date", value: project.eventDate ? monthYear.format(new Date(`${project.eventDate}T00:00:00Z`)) : undefined },
  ];
  return facts.filter((f): f is { label: string; value: string } => Boolean(f.value && f.value.trim()));
}

export const projectHref = (slug: string) => `/our-work/${slug}`;

/** Previous / next in the manual order, among the projects this build shows (placeholders filtered). */
export function neighbours(projects: readonly ProjectCard[], slug: string): { previous?: ProjectLink; next?: ProjectLink } {
  const i = projects.findIndex((p) => p.slug === slug);
  const link = (p: ProjectCard | undefined) => (p ? { slug: p.slug, title: p.title } : undefined);
  if (i < 0) return { previous: undefined, next: undefined };
  return { previous: link(projects[i - 1]), next: link(projects[i + 1]) };
}

/** OUR_WORK_MIN_PROJECTS (server setting), default 3. */
export const ourWorkMinProjects = (raw: string | undefined = process.env.OUR_WORK_MIN_PROJECTS) =>
  countSetting("OUR_WORK_MIN_PROJECTS", raw, OUR_WORK_MIN_PROJECTS);

export const ourWorkLive = (projects: readonly ProjectCard[]) => projects.length >= ourWorkMinProjects();

/**
 * A service page's relevant projects (5.6): published projects whose category is the service or that list it, in the
 * manual order, at most 3. Optional content: if the backend fails, the last good list or nothing (never an error).
 */
export async function loadServiceProjects(service: string, options: LoadOptions = {}): Promise<ProjectCard[]> {
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const key = `service:${baseUrl}:${service}`;
  const result = await apiGet<ProjectCard>(`/projects?service=${encodeURIComponent(service)}&page=0&size=12`, {
    baseUrl,
    fetchImpl: options.fetchImpl,
    revalidate: REVALIDATE_SECONDS,
  });
  if (result.ok) lastGood.set(key, result.data);
  const list = result.ok ? result.data : ((lastGood.get(key) as ProjectCard[] | undefined) ?? []);
  return publishable(list, options.env).slice(0, 3);
}

/**
 * Homepage Featured Work (spec 2.6, 5.6): the first featured project leads; up to four others follow, other featured
 * projects first, then the manual order. None while Our Work is not live or no project is featured.
 */
export function featuredWork(projects: readonly ProjectCard[]): { lead: ProjectCard; supporting: ProjectCard[] } | null {
  if (!ourWorkLive(projects)) return null;
  const shown = projects.filter((p) => p.cover);
  const lead = shown.find((p) => p.featured);
  if (!lead) return null;
  const others = shown.filter((p) => p !== lead);
  return { lead, supporting: [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)].slice(0, 4) };
}
