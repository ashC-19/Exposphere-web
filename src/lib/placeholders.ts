/**
 * Production guard (Q-2.3-5, X-3): records marked `placeholder: true` never reach a production build.
 * Development and test builds keep them so the layout can be reviewed (with a "Sample content" badge).
 */
export function publishable<T extends { placeholder?: boolean }>(
  records: readonly T[],
  env: string | undefined = process.env.NODE_ENV,
): T[] {
  return env === "production" ? records.filter((r) => !r.placeholder) : [...records];
}
