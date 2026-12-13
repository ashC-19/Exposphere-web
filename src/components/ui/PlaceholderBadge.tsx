import { cx } from "./cx";

/** Marks dummy content in development and test builds. Never rendered in production (X-3). */
export function PlaceholderBadge({ label = "Sample content", position = "top" }: { label?: string; position?: "top" | "bottom" }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <span
      className={cx(
        "absolute left-3 z-10 rounded-pill bg-midnight/85 px-2.5 py-1 text-label font-semibold uppercase tracking-wide text-white",
        position === "top" ? "top-3" : "bottom-3",
      )}
    >
      {label}
    </span>
  );
}
