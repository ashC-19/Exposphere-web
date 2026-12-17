import { describe, expect, it } from "vitest";
import { mediaImageConfig } from "./image-config";

describe("Image settings for backend media (5.4)", () => {
  it("allows only the API origin's /media/ files, without query strings", () => {
    expect(mediaImageConfig("https://api.exposphere.in")).toEqual({
      remotePatterns: [{ protocol: "https", hostname: "api.exposphere.in", port: "", pathname: "/media/**", search: "" }],
      formats: ["image/avif", "image/webp"],
      dangerouslyAllowLocalIP: false,
    });
  });

  it("allows the local network only for a local development or test API", () => {
    expect(mediaImageConfig("http://localhost:8081").dangerouslyAllowLocalIP).toBe(true);
    expect(mediaImageConfig("http://127.0.0.1:8080").dangerouslyAllowLocalIP).toBe(true);
    expect(mediaImageConfig("http://10.0.0.5:8080").dangerouslyAllowLocalIP).toBe(false);
  });

  it("allows no remote images when the API address is missing or invalid", () => {
    expect(mediaImageConfig(undefined).remotePatterns).toEqual([]);
    expect(mediaImageConfig("not a url").remotePatterns).toEqual([]);
  });
});
