import { showsSampleContent } from "@/lib/placeholders";
import { cx } from "./cx";

/** Marks dummy content wherever it is shown: development and test builds, and the hosted demo (X-3, D-DEMO-6). */
export function PlaceholderBadge({ label = "Sample content", position = "top" }: { label?: string; position?: "top" | "bottom" }) {
  if (!showsSampleContent()) return null;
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
