type GtagArgs = unknown[];
type GtagFn = (...args: GtagArgs) => void;
type WindowWithGtag = Window & { gtag?: GtagFn; dataLayer?: unknown[] };

export const useAnalytics = () => {
  const track = (event: string, params: Record<string, unknown> = {}) => {
    if (!process.client) return;
    const w = window as WindowWithGtag;
    if (typeof w.gtag === "function") {
      w.gtag("event", event, params);
    }
    // Always queue to dataLayer so events survive even if gtag loads late
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...params });
  };

  const trackCta = (label: string, location?: string) =>
    track("cta_click", { event_category: "engagement", event_label: label, location });

  const trackLead = (params: Record<string, unknown> = {}) =>
    track("generate_lead", { event_category: "registration", value: 1, ...params });

  const trackFormFieldFocus = (fieldName: string) =>
    track("form_field_focus", { event_category: "form", field_name: fieldName });

  const trackViewSection = (section: string) =>
    track("view_section", { event_category: "engagement", section });

  return { track, trackCta, trackLead, trackFormFieldFocus, trackViewSection };
};
