/**
 * Production guard (Q-2.3-5, X-3): records marked `placeholder: true` never reach a production build.
 * Development and test builds keep them so the layout can be reviewed (with a "Sample content" badge).
 * Hosted demo only (D-DEMO-6): NEXT_PUBLIC_SHOW_SAMPLE_CONTENT=true keeps them, badges included, in a production
 * build. Never set it for the real launch.
 */
export function showsSampleContent(
  env: string | undefined = process.env.NODE_ENV,
  sampleSwitch: string | undefined = process.env.NEXT_PUBLIC_SHOW_SAMPLE_CONTENT,
): boolean {
  return env !== "production" || sampleSwitch === "true";
}

export function publishable<T extends { placeholder?: boolean }>(
  records: readonly T[],
  env: string | undefined = process.env.NODE_ENV,
  sampleSwitch: string | undefined = process.env.NEXT_PUBLIC_SHOW_SAMPLE_CONTENT,
): T[] {
  return showsSampleContent(env, sampleSwitch) ? [...records] : records.filter((r) => !r.placeholder);
}
