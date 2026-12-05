export const DEFAULT_GA_MEASUREMENT_ID = "G-S78E6C02RX";

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID !== undefined
    ? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID.trim()
    : process.env.NODE_ENV === "production"
      ? DEFAULT_GA_MEASUREMENT_ID
      : "";

export function isValidGaMeasurementId(id: string): boolean {
  return /^G-[A-Z0-9]+$/i.test(id);
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type LeadFormLocation = "lead_modal" | "contact_section";
export type ContactChannel = "phone" | "whatsapp" | "telegram" | "viber" | "email";
export type ContactLocation =
  | "header_desktop"
  | "header_mobile"
  | "contact_section"
  | "lead_modal_success";

/** Send a GA4 event if gtag is loaded in the browser. Never pass PII. */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (
    typeof window === "undefined" ||
    !GA_MEASUREMENT_ID ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", eventName, params);
}

/** Track successful lead form submission without any personal data. */
export function trackLeadSubmit(params: {
  formLocation: LeadFormLocation;
  locale: string;
  serviceName: string;
}): void {
  trackEvent("generate_lead", {
    form_location: params.formLocation,
    locale: params.locale,
    service_name: params.serviceName,
  });
}

/** Track clicks on direct contact channels (phone, messengers, email). */
export function trackContactClick(params: {
  channel: ContactChannel;
  location: ContactLocation;
  locale: string;
}): void {
  trackEvent("contact_click", {
    contact_channel: params.channel,
    contact_location: params.location,
    locale: params.locale,
  });
}
