/** Marks dummy content in development and test builds. Never rendered in production (X-3). */
export function PlaceholderBadge({ label = "Sample content" }: { label?: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <span className="absolute left-3 top-3 z-10 rounded-pill bg-midnight/85 px-2.5 py-1 text-label font-semibold uppercase tracking-wide text-white">
      {label}
    </span>
  );
}
