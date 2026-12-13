import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { allReady as everything } from "@/content/navigation";

// Phase 2 end state: everything built except Our Work and Gallery (Phase 5).
const allReady = { ...everything, ourWork: false, gallery: false };
import { services } from "@/content/services";
import { SiteHeader } from "./SiteHeader";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

beforeEach(() => {
  nav.pathname = "/";
});

const desktopNav = () => screen.getByRole("navigation", { name: "Main" });

describe("SiteHeader", () => {
  it("TC-2.1-03: logo links home with an accessible name and a sized image", () => {
    render(<SiteHeader ready={allReady} />);
    const logo = within(screen.getByRole("banner")).getAllByRole("link", { name: "ExpoSphere – home" })[0];
    expect(logo).toHaveAttribute("href", "/");
    const img = logo.querySelector("img");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
  });

  it("TC-2.1-04: renders only ready items with the exact labels", () => {
    render(<SiteHeader ready={allReady} />);
    const items = within(desktopNav()).getAllByRole("listitem", { hidden: false });
    const labels = items.filter((li) => li.parentElement?.parentElement === desktopNav()).map((li) => li.textContent);
    expect(labels).toEqual(["About Us", "Services", "Contact"]);
    expect(screen.queryByText("Our Work")).toBeNull();
    expect(screen.queryByText("Gallery")).toBeNull();
  });

  it("hides nav items and the CTA while their pages do not exist", () => {
    render(<SiteHeader ready={{ ...allReady, about: false, services: false, serviceDetails: false, contact: false }} />);
    expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Discuss Your Event/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Open menu" })).toBeNull();
  });

  it("TC-2.1-05: CTA is a primary link to /contact", () => {
    render(<SiteHeader ready={allReady} />);
    const cta = within(screen.getByRole("banner")).getAllByRole("link", { name: /Discuss Your Event/ })[0];
    expect(cta).toHaveAttribute("href", "/contact");
    expect(cta.className).toContain("bg-gold");
  });

  it("TC-2.1-06: Services dropdown opens and closes by click, All Services first then the 8 services", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Services" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = document.getElementById(trigger.getAttribute("aria-controls")!)!;
    expect(within(menu).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "All Services",
      ...services.map((s) => s.name),
    ]);
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("TC-2.1-07: keyboard opens the dropdown; Escape closes it and returns focus", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Services" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(document.activeElement).toHaveTextContent("All Services");
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("TC-2.1-07: hovering does not open the dropdown", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Services" });
    await user.hover(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("TC-2.1-08: outside click and choosing an item close the dropdown", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Services" });
    await user.click(trigger);
    await user.click(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    const menu = document.getElementById(trigger.getAttribute("aria-controls")!)!;
    const link = within(menu).getByRole("link", { name: "Corporate Events" });
    link.addEventListener("click", (e) => e.preventDefault());
    await user.click(link);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("TC-2.1-09: active item has aria-current; Services is active on a service page", () => {
    nav.pathname = "/about";
    const { unmount } = render(<SiteHeader ready={allReady} />);
    expect(within(desktopNav()).getByRole("link", { name: "About Us" })).toHaveAttribute("aria-current", "page");
    unmount();
    nav.pathname = "/services/corporate-events";
    render(<SiteHeader ready={allReady} />);
    expect(within(desktopNav()).getByRole("button", { name: "Services" })).toHaveAttribute("data-active", "true");
  });

  it("TC-2.1-11: header is solid at scroll 0 when transparency is off", () => {
    render(<SiteHeader ready={allReady} transparentOnHome={false} />);
    expect(screen.getByRole("banner")).toHaveAttribute("data-state", "solid");
  });

  it("TC-16-03: by default the homepage header is transparent with the dark logo, and solid with the light logo after scrolling", () => {
    render(<SiteHeader ready={allReady} />);
    const header = screen.getByRole("banner");
    const logoSrc = () => decodeURIComponent(within(header).getByRole("link", { name: "ExpoSphere – home" }).querySelector("img")!.getAttribute("src")!);
    expect(header).toHaveAttribute("data-state", "transparent");
    expect(logoSrc()).toMatch(/logo-wordmark-dark\.png/);
    act(() => {
      Object.defineProperty(window, "scrollY", { value: 400, configurable: true });
      fireEvent.scroll(window);
    });
    expect(header).toHaveAttribute("data-state", "solid");
    expect(logoSrc()).toMatch(/logo-wordmark\.png/);
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  it("TC-2.1-10 (unit): with transparency on, the homepage header is transparent at the top and solid after scrolling", () => {
    render(<SiteHeader ready={allReady} transparentOnHome />);
    const header = screen.getByRole("banner");
    expect(header).toHaveAttribute("data-state", "transparent");
    act(() => {
      Object.defineProperty(window, "scrollY", { value: 400, configurable: true });
      fireEvent.scroll(window);
    });
    expect(header).toHaveAttribute("data-state", "solid");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  it("inner pages are solid even with transparency on", () => {
    nav.pathname = "/about";
    render(<SiteHeader ready={allReady} transparentOnHome />);
    expect(screen.getByRole("banner")).toHaveAttribute("data-state", "solid");
  });
});

describe("Mobile menu (TC-2.1-14, TC-2.1-17)", () => {
  it("opens a dialog with focus inside, closes with the close button and returns focus", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    const openBtn = screen.getByRole("button", { name: "Open menu" });
    expect(openBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(openBtn);
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog).toHaveAttribute("open");
    expect(openBtn).toHaveAttribute("aria-expanded", "true");
    const closeBtn = within(dialog).getByRole("button", { name: "Close menu" });
    expect(closeBtn).toHaveFocus();
    expect(within(dialog).getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    await user.click(closeBtn);
    expect(dialog).not.toHaveAttribute("open");
    expect(openBtn).toHaveFocus();
  });

  it("closes on Escape (dialog cancel) and locks background scroll while open", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(document.documentElement.style.overflow).toBe("hidden");
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(dialog).not.toHaveAttribute("open");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("closes after choosing a link", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    const link = within(dialog).getByRole("link", { name: "About Us" });
    link.addEventListener("click", (e) => e.preventDefault());
    await user.click(link);
    expect(dialog).not.toHaveAttribute("open");
  });

  it("has a Services accordion with All Services + 8 links", async () => {
    const user = userEvent.setup();
    render(<SiteHeader ready={allReady} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    const acc = within(dialog).getByRole("button", { name: "Services" });
    expect(acc).toHaveAttribute("aria-expanded", "false");
    await user.click(acc);
    expect(acc).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(acc.getAttribute("aria-controls")!)!;
    expect(within(panel).getAllByRole("link")).toHaveLength(9);
  });
});
