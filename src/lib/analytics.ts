/**
 * Analytics hook (3.5): pushes events to the Google Tag Manager data layer. GA4/GTM themselves arrive in Phase 6;
 * until then the events simply wait in window.dataLayer. Never pass personal data (names, emails, phones, messages).
 */
type Params = Record<string, string | number | boolean>;

export function trackEvent(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...params });
}
