import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Lightbox, type LightboxImage } from "./Lightbox";

const images: LightboxImage[] = [
  { id: "1", src: "http://api.test/media/1.jpg", width: 1600, height: 1000, alt: "First image", caption: "Opening night", credit: "Sample Studio" },
  { id: "2", src: "http://api.test/media/2.jpg", width: 1000, height: 1600, alt: "Second image", project: { href: "/our-work/summit", title: "Sample Summit" } },
  { id: "3", src: "http://api.test/media/3.jpg", width: 1600, height: 1200, alt: "Third image" },
];

function Harness({ start = 0, onClose = () => {} }: { start?: number | null; onClose?: () => void }) {
  const [index, setIndex] = useState<number | null>(start);
  return (
    <Lightbox
      images={images}
      index={index}
      onNavigate={setIndex}
      onClose={() => {
        setIndex(null);
        onClose();
      }}
    />
  );
}

const viewer = () => screen.getByRole("dialog", { name: "Image viewer", hidden: true });
// A closed <dialog> has no accessible name in jsdom; check it directly.
const dialogElement = () => document.querySelector("dialog")!;
const shownAlt = () => within(viewer()).getAllByRole("img", { hidden: true }).find((i) => !i.hasAttribute("data-preload"))?.getAttribute("alt");

describe("Lightbox (5.5)", () => {
  // TC-5.5-02, TC-5.5-10
  it("opens as a named modal with the image, its alt text and focus on Close", () => {
    render(<Harness />);
    expect(viewer()).toHaveAttribute("open");
    expect(shownAlt()).toBe("First image");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  // TC-5.5-03
  it("moves with the buttons and arrow keys, shows the position and stops at the ends", async () => {
    render(<Harness />);
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous image" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    expect(shownAlt()).toBe("Second image");
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next image" })).toBeDisabled();
    fireEvent.keyDown(viewer(), { key: "ArrowLeft" });
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("moves by swipe", () => {
    render(<Harness start={1} />);
    fireEvent.touchStart(viewer(), { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(viewer(), { changedTouches: [{ clientX: 100 }] });
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    fireEvent.touchStart(viewer(), { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(viewer(), { changedTouches: [{ clientX: 120 }] });
    expect(screen.getByText("3 of 3")).toBeInTheDocument(); // too short to count
    fireEvent.touchStart(viewer(), { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(viewer(), { changedTouches: [{ clientX: 300 }] });
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("closes by the button, Escape and the backdrop", async () => {
    const onClose = vi.fn();
    const { unmount } = render(<Harness onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(dialogElement()).not.toHaveAttribute("open");
    unmount();

    render(<Harness onClose={onClose} />);
    fireEvent(viewer(), new Event("cancel", { cancelable: true })); // what Escape fires
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(dialogElement()).not.toHaveAttribute("open");
  });

  it("closes on a click in the empty space around the image (the full-screen backdrop), not on the image or caption", () => {
    const onClose = vi.fn();
    // Stays open (fixed index), so every area can be clicked in turn.
    render(<Lightbox images={images} index={0} onNavigate={() => {}} onClose={onClose} />);
    fireEvent.click(within(viewer()).getAllByRole("img", { hidden: true })[0]);
    fireEvent.click(screen.getByText("Opening night"));
    expect(onClose).not.toHaveBeenCalled();
    const empty = viewer().querySelectorAll("[data-backdrop]");
    expect(empty.length).toBeGreaterThan(0);
    for (const area of empty) fireEvent.click(area);
    expect(onClose).toHaveBeenCalledTimes(empty.length);
    fireEvent.click(viewer());
    expect(onClose).toHaveBeenCalledTimes(empty.length + 1);
  });

  // TC-5.5-04
  it("shows the caption and credit, and View project only when linked", async () => {
    render(<Harness />);
    expect(screen.getByText("Opening night")).toBeInTheDocument();
    expect(screen.getByText("Photo: Sample Studio")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /View project/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("link", { name: "View project: Sample Summit" })).toHaveAttribute("href", "/our-work/summit");
  });

  it("preloads only the neighbours", () => {
    render(<Harness start={1} />);
    const preloads = viewer().querySelectorAll("img[data-preload]");
    expect(Array.from(preloads).map((i) => i.getAttribute("src"))).toEqual([expect.stringContaining("1.jpg"), expect.stringContaining("3.jpg")]);
  });

  it("keeps Tab inside the viewer", () => {
    render(<Harness start={1} />);
    const close = screen.getByRole("button", { name: "Close" });
    const next = screen.getByRole("button", { name: "Next image" });
    next.focus();
    fireEvent.keyDown(viewer(), { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(viewer(), { key: "Tab", shiftKey: true });
    expect(next).toHaveFocus();
  });

  // TC-5.7-03: admin-entered text is shown as text, never as markup
  it("shows script-like captions, credits and project titles as plain text", () => {
    const attack = '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>';
    render(
      <Lightbox
        images={[{ id: "9", src: "http://api.test/media/9.jpg", width: 1600, height: 1000, alt: attack, caption: attack, credit: attack, project: { href: "/our-work/x", title: attack } }]}
        index={0}
        onNavigate={() => {}}
        onClose={() => {}}
      />,
    );
    const dialog = document.querySelector("dialog")!;
    expect(dialog.querySelector("script")).toBeNull();
    expect(dialog.querySelector('img[src="x"]')).toBeNull();
    expect(dialog.textContent).toContain('<img src=x onerror="window.__xss=1">');
    expect((window as unknown as { __xss?: number }).__xss).toBeUndefined();
  });
});
