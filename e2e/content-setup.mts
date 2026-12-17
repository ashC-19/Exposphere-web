/**
 * Test content for the Our Work browser tests (5.4), on the E2E backend (E2E_API_BASE_URL, default 8081):
 * three published projects and one draft with a preview link, made with the fake ADMIN account from
 * ../exposphere-admin/.env.e2e.local (git-ignored). Images are generated plain-colour PNGs (no photos), titles start
 * with "Web E2E" and everything is deleted again by `remove` (also at the start of `setup`, after a failed run).
 *
 *   node e2e/content-setup.mts setup    (before the production build: the pages are generated from these records)
 *   node e2e/content-setup.mts remove
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { request, type APIRequestContext } from "@playwright/test";

const API = process.env.E2E_API_BASE_URL ?? "http://localhost:8081";
const ADMIN_ORIGIN = "http://localhost:3001";
const OUT = ".e2e-content.json";
const PREFIX = "Web E2E";

export type E2EContent = {
  projects: { slug: string; title: string; category: string }[];
  draft: { slug: string; title: string; previewPath: string };
};

function readAccount(): { email: string; password: string } | null {
  const file = "../exposphere-admin/.env.e2e.local";
  if (!existsSync(file)) return null;
  const values = Object.fromEntries(
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map((m) => [m[1], m[2].trim()]),
  );
  return values.E2E_ADMIN_EMAIL && values.E2E_ADMIN_PASSWORD ? { email: values.E2E_ADMIN_EMAIL, password: values.E2E_ADMIN_PASSWORD } : null;
}

async function session(): Promise<{ api: APIRequestContext; headers: Record<string, string> } | null> {
  const account = readAccount();
  if (!account) return null;
  const api = await request.newContext({ baseURL: API, extraHTTPHeaders: { Origin: ADMIN_ORIGIN } });
  const csrf = (await (await api.get("/api/v1/auth/csrf")).json()).respBody[0];
  const login = await api.post("/api/v1/auth/login", { headers: { [csrf.headerName]: csrf.token }, data: account });
  if (!login.ok()) throw new Error(`E2E content: sign-in failed (${login.status()})`);
  const token = (await login.json()).respBody[0].csrfToken as string;
  return { api, headers: { [csrf.headerName]: token } };
}

async function ok<T>(response: Awaited<ReturnType<APIRequestContext["get"]>>, what: string): Promise<T> {
  if (!response.ok()) throw new Error(`E2E content: ${what} failed (${response.status()}): ${await response.text()}`);
  return ((await response.json()) as { respBody: T[] }).respBody[0];
}

// ---- a plain-colour PNG (no photo, so nothing stock is shown as work) ----
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf: Buffer) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
export function solidPng(width: number, height: number, [r, g, b]: [number, number, number]): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const run = Date.now().toString(36);
const COLOURS: [number, number, number][] = [[16, 27, 45], [30, 52, 80], [197, 164, 109], [105, 115, 134], [245, 241, 233]];

async function upload(api: APIRequestContext, headers: Record<string, string>, i: number, alt: string, height = 1000) {
  const asset = await ok<{ id: number; version: number }>(
    await api.post("/api/v1/admin/media", {
      headers,
      multipart: { file: { name: `web-e2e-${run}-${i}.png`, mimeType: "image/png", buffer: solidPng(1600, height, COLOURS[i % COLOURS.length]) } },
    }),
    "upload",
  );
  return ok<{ id: number }>(
    await api.patch(`/api/v1/admin/media/${asset.id}`, { headers, data: { altText: alt, caption: null, credit: null, stock: false, version: asset.version } }),
    "alt text",
  );
}

type Project = { id: number; slug: string; title: string; category: string; version: number; status: string };

async function act(api: APIRequestContext, headers: Record<string, string>, p: Project, action: string): Promise<Project> {
  return ok<Project>(await api.post(`/api/v1/admin/projects/${p.id}/actions`, { headers, data: { action, version: p.version } }), action);
}

export async function setup(): Promise<E2EContent | null> {
  await remove();
  const s = await session();
  if (!s) {
    console.log("E2E content: no fake ADMIN account (../exposphere-admin/.env.e2e.local); Our Work tests will be skipped.");
    return null;
  }
  const { api, headers } = s;
  const cover = await Promise.all([0, 1, 2, 3].map((i) => upload(api, headers, i, `Test image ${i + 1}: a plain colour panel`)));
  const extra = await upload(api, headers, 4, "Test image 5: a tall plain colour panel", 1600);
  const specs = [
    { key: "alpha", category: "corporate-events", client: "Sample Client Co.", outcome: "The outcome, in plain text.\n\n- first result\n- second result" },
    { key: "beta", category: "luxury-weddings", client: null, outcome: null },
    { key: "gamma", category: "brand-activations", client: null, outcome: null },
  ];
  const created: Project[] = [];
  for (const [i, spec] of specs.entries()) {
    let p = await ok<Project>(
      await api.post("/api/v1/admin/projects", {
        headers,
        data: {
          title: `${PREFIX} Project ${spec.key[0].toUpperCase()}${spec.key.slice(1)} ${run}`,
          slug: `web-e2e-${spec.key}-${run}`,
          category: spec.category,
          shortDescription: `Automated test project ${spec.key}. Deleted after the test run.`,
          overview: "An overview paragraph.\n\nA second overview paragraph with <b>tags shown as text</b>.",
          challenge: i === 0 ? "The challenge, in plain text." : "",
          approach: i === 0 ? "The approach:\n\n- first step\n- second step" : "",
          execution: "",
          outcome: spec.outcome ?? "",
          clientName: spec.client ?? "",
          location: i === 0 ? "Sample City" : "",
          eventDate: i === 0 ? "2026-02-12" : "",
          seoTitle: "",
          seoDescription: "",
          featured: i === 0,
          coverAssetId: cover[i].id,
          services: i === 0 ? ["brand-activations"] : [],
          images: i === 0 ? [{ assetId: cover[3].id, caption: "A test caption" }, { assetId: extra.id, caption: "" }] : [],
          relatedProjectIds: i === 0 ? [] : [created[0].id],
          permission: { givenBy: "Sample Client Co. (test)", date: "2026-12-01", method: "EMAIL", note: "", documentRef: "" },
        },
      }),
      `create ${spec.key}`,
    );
    for (const action of ["SUBMIT", "APPROVE", "PUBLISH"]) p = await act(api, headers, p, action);
    created.push(p);
  }
  const draft = await ok<Project>(
    await api.post("/api/v1/admin/projects", {
      headers,
      data: {
        title: `${PREFIX} Draft ${run}`,
        slug: `web-e2e-draft-${run}`,
        category: "fashion-shows",
        shortDescription: "Automated draft for the preview test.",
        overview: "Draft overview.",
        coverAssetId: cover[3].id,
        services: [],
        images: [],
        relatedProjectIds: [],
        featured: false,
        permission: { givenBy: "", date: "", method: "", note: "", documentRef: "" },
      },
    }),
    "create draft",
  );
  const link = await ok<{ path: string }>(await api.post(`/api/v1/admin/projects/${draft.id}/preview-link`, { headers }), "preview link");
  await api.dispose();

  const content: E2EContent = {
    projects: created.map((p) => ({ slug: p.slug, title: p.title, category: p.category })),
    draft: { slug: draft.slug, title: draft.title, previewPath: link.path },
  };
  writeFileSync(OUT, JSON.stringify(content, null, 2));
  console.log(`E2E content: ${created.length} published test projects and 1 draft created.`);
  return content;
}

export async function remove(): Promise<void> {
  rmSync(OUT, { force: true });
  const s = await session();
  if (!s) return;
  const { api, headers } = s;
  const projects = (await (await api.get("/api/v1/admin/projects?size=100")).json()).respBody as { id: number; title: string }[];
  for (const p of projects.filter((p) => p.title.startsWith(PREFIX))) {
    const detail = await ok<Project & { live: boolean }>(await api.get(`/api/v1/admin/projects/${p.id}`), "read");
    if (detail.live) await api.post(`/api/v1/admin/projects/${p.id}/actions`, { headers, data: { action: "UNPUBLISH", version: detail.version } });
    await api.delete(`/api/v1/admin/projects/${p.id}`, { headers });
  }
  for (let page = 0; page < 10; page++) {
    const media = (await (await api.get(`/api/v1/admin/media?page=${page}&size=100`)).json()).respBody as { id: number; originalName: string | null }[];
    for (const m of media.filter((m) => /^web-e2e-[a-z0-9]+-\d\.png$/.test(m.originalName ?? ""))) {
      await api.delete(`/api/v1/admin/media/${m.id}`, { headers });
    }
    if (media.length < 100) break;
  }
  await api.dispose();
}

export function readContent(): E2EContent | null {
  return existsSync(OUT) ? (JSON.parse(readFileSync(OUT, "utf8")) as E2EContent) : null;
}

const command = process.argv[2];
if (command === "setup") await setup();
else if (command === "remove") await remove();
