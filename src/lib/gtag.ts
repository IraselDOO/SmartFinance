export const DEFAULT_GA_MEASUREMENT_ID = "G-S78E6C02RX";
export const DEFAULT_ALLOWED_GA_HOSTS = ["s-fin.me", "www.s-fin.me"];
const INTERNAL_TRAFFIC_STORAGE_KEY = "sf_ga_internal";

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID !== undefined
    ? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID.trim()
    : process.env.NODE_ENV === "production"
      ? DEFAULT_GA_MEASUREMENT_ID
      : "";

export function isValidGaMeasurementId(id: string): boolean {
  return /^G-[A-Z0-9]+$/i.test(id);
}

/** Return normalized list of hostnames permitted to send GA4 hits. */
export function getAllowedGaHosts(): string[] {
  const raw = process.env.NEXT_PUBLIC_GA_ALLOWED_HOSTS?.trim();
  if (!raw) {
    return DEFAULT_ALLOWED_GA_HOSTS;
  }
  const hosts = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return hosts.length > 0 ? hosts : DEFAULT_ALLOWED_GA_HOSTS;
}

/** Check whether the current hostname should report analytics to GA4. */
export function isAllowedGaHost(hostname: string): boolean {
  const allowed = getAllowedGaHosts();
  if (allowed.includes("*")) {
    return true;
  }
  const normalized = String(hostname || "").trim().toLowerCase();
  return Boolean(normalized && allowed.includes(normalized));
}

/** Read and optionally update the internal-traffic flag via ?internal=1|0. */
export function resolveInternalTrafficFlag(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get("internal")?.trim().toLowerCase();
    if (param === "1" || param === "true") {
      window.localStorage.setItem(INTERNAL_TRAFFIC_STORAGE_KEY, "1");
    } else if (param === "0" || param === "false") {
      window.localStorage.removeItem(INTERNAL_TRAFFIC_STORAGE_KEY);
    }
    return window.localStorage.getItem(INTERNAL_TRAFFIC_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __sfGaInitialized?: boolean;
  }
}

export type LeadFormLocation = "lead_modal" | "contact_section";
export type ContactChannel = "phone" | "whatsapp" | "telegram" | "viber" | "email";
export type ContactLocation =
  | "header_desktop"
  | "header_mobile"
  | "contact_section"
  | "lead_modal_success";

export type ServiceId =
  | "accounting"
  | "registration"
  | "consulting"
  | "recovery"
  | "additional"
  | "general_consultation"
  | "inline_contact"
  | "other";

const KNOWN_SERVICE_IDS = new Set<string>([
  "accounting",
  "registration",
  "consulting",
  "recovery",
  "additional",
]);

/** Map a localized service title back to its canonical ServiceId. */
export function resolveServiceId(
  serviceTitle: string,
  services: ReadonlyArray<{ id: string; title: string }>,
  generalConsultationLabel?: string
): ServiceId {
  const normalized = String(serviceTitle || "").trim();
  const matched = services.find((item) => item.title === normalized);
  if (matched && KNOWN_SERVICE_IDS.has(matched.id)) {
    return matched.id as ServiceId;
  }
  if (generalConsultationLabel && normalized === generalConsultationLabel) {
    return "general_consultation";
  }
  return "other";
}

function callGtag(...args: unknown[]): void {
  if (
    typeof window === "undefined" ||
    !isValidGaMeasurementId(GA_MEASUREMENT_ID) ||
    !isAllowedGaHost(window.location.hostname)
  ) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    // GA4 requires pushing the native Arguments object onto dataLayer.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }

  window.gtag(...args);
}

/** Send a GA4 event if gtag is allowed on this host. Never pass PII. */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (!params) {
    callGtag("event", eventName);
    return;
  }
  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      cleanParams[key] = value;
    }
  }
  callGtag("event", eventName, cleanParams);
}

/** Set active interface locale as a GA4 user property. */
export function setUserLocale(locale: string): void {
  callGtag("set", "user_properties", { site_locale: locale });
}

/** Track explicit user switches between interface languages. */
export function trackLanguageChange(params: {
  fromLocale: string;
  toLocale: string;
  pagePath?: string;
}): void {
  trackEvent("language_change", {
    from_locale: params.fromLocale,
    to_locale: params.toLocale,
    page_path: params.pagePath,
  });
}

/** Track successful lead form submission without any personal data. */
export function trackLeadSubmit(params: {
  formLocation: LeadFormLocation;
  locale: string;
  serviceId: ServiceId;
  serviceName: string;
  pagePath?: string;
  contentSlug?: string;
}): void {
  trackEvent("generate_lead", {
    form_location: params.formLocation,
    locale: params.locale,
    service_id: params.serviceId,
    service_name: params.serviceName,
    page_path: params.pagePath,
    content_slug: params.contentSlug,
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
