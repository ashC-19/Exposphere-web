import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GalleryBrowser } from "./GalleryBrowser";
import type { LightboxImage } from "./Lightbox";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => "/gallery" }));

const image = (id: string, placeholder?: boolean): LightboxImage => ({
  id,
  src: `http://localhost:8080/media/${id}.webp`,
  width: 800,
  height: 600,
  alt: `Photo ${id}`,
  placeholder,
});

// Demo deployment (TC-D-07, D-DEMO-6): sample gallery photos carry the "Sample image" badge, real ones do not.
describe("GalleryBrowser sample badge", () => {
  it("labels sample photos only", () => {
    render(
      <GalleryBrowser
        highlights={[]}
        items={[image("1", true), image("2")]}
        initialCount={12}
        initialImage={null}
        step={12}
        category={null}
        highlightsHeading="Highlights"
      />,
    );
    const sample = screen.getByRole("button", { name: /Photo 1/ });
    const real = screen.getByRole("button", { name: /Photo 2/ });
    expect(within(sample).getByText("Sample image")).toBeInTheDocument();
    expect(within(real).queryByText("Sample image")).toBeNull();
  });
});
