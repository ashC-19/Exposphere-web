import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, demoGate } from "./proxy";

const request = (authorization?: string) =>
  new NextRequest(new URL("/about", "https://exposphere-demo.netlify.app"), {
    headers: authorization ? { authorization } : {},
  });
const basic = (user: string, password: string) => `Basic ${btoa(`${user}:${password}`)}`;
const settings = { username: "demo", password: "a-long-demo-password" };

// Demo deployment (TC-D-08..10, D-DEMO-5): one shared password for the whole hosted demo, never indexed.
describe("demoGate", () => {
  it("lets every request through unchanged when no password is set (local and real launch)", () => {
    const response = demoGate(request(), { username: undefined, password: undefined });
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-robots-tag")).toBeNull();
  });

  it("asks for the password when it is missing", () => {
    const response = demoGate(request(), settings);
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe('Basic realm="ExpoSphere demo", charset="UTF-8"');
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("refuses a wrong password, a wrong username and a malformed header", () => {
    expect(demoGate(request(basic("demo", "wrong")), settings).status).toBe(401);
    expect(demoGate(request(basic("someone", settings.password)), settings).status).toBe(401);
    expect(demoGate(request("Basic !!!"), settings).status).toBe(401);
    expect(demoGate(request("Bearer abc"), settings).status).toBe(401);
  });

  it("lets the right username and password through, marked noindex", () => {
    const response = demoGate(request(basic("demo", settings.password)), settings);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("uses 'demo' as the username when none is set", () => {
    const response = demoGate(request(basic("demo", settings.password)), { username: undefined, password: settings.password });
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("does not guard static build files and public images (the image service fetches them without a password)", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    expect(matcher.test("/_next/static/chunk.js")).toBe(false);
    expect(matcher.test("/images/placeholder/home-hero.jpg")).toBe(false);
    expect(matcher.test("/")).toBe(true);
    expect(matcher.test("/our-work/sample")).toBe(true);
    expect(matcher.test("/_next/image")).toBe(true);
  });
});
