import { NextResponse, type NextRequest } from "next/server";

/**
 * Hosted demo only (D-DEMO-5): with SITE_PASSWORD set (server-side, never NEXT_PUBLIC_), every page asks for one shared
 * username (SITE_USERNAME, default "demo") and password through the browser's login box, and every response is marked
 * noindex, so the demo and its sample content never reach search engines. Not set: nothing changes.
 */
type GateSettings = { username: string | undefined; password: string | undefined };

const REALM = 'Basic realm="ExpoSphere demo", charset="UTF-8"';
const NOINDEX = "noindex, nofollow";

/** Compares without stopping at the first difference, so the time taken says nothing about the password. */
function same(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function credentials(header: string | null): { user: string; password: string } | null {
  if (!header?.startsWith("Basic ")) return null;
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6).trim()), (c) => c.charCodeAt(0)));
    const colon = decoded.indexOf(":");
    return colon < 0 ? null : { user: decoded.slice(0, colon), password: decoded.slice(colon + 1) };
  } catch {
    return null;
  }
}

export function demoGate(request: NextRequest, settings: GateSettings): NextResponse {
  const password = settings.password?.trim();
  if (!password) return NextResponse.next();
  const username = settings.username?.trim() || "demo";
  const given = credentials(request.headers.get("authorization"));
  const userOk = same(given?.user ?? "", username);
  const passwordOk = same(given?.password ?? "", password);
  if (!given || !userOk || !passwordOk) {
    return new NextResponse("This demo is private.", {
      status: 401,
      headers: { "WWW-Authenticate": REALM, "X-Robots-Tag": NOINDEX, "Cache-Control": "no-store" },
    });
  }
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", NOINDEX);
  return response;
}

export function proxy(request: NextRequest) {
  return demoGate(request, { username: process.env.SITE_USERNAME, password: process.env.SITE_PASSWORD });
}

export const config = {
  // Static build files and public images stay open: the hosting image service fetches them without a password.
  matcher: ["/((?!_next/static|images/|favicon.ico).*)"],
};
