const ATTRIBUTION_STORAGE_KEY = "sf_attribution_v1";

export interface VisitAttribution {
  landingPage: string;
  referrer: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}

export interface LeadAttribution extends VisitAttribution {
  pagePath: string;
  contentSlug?: string;
}

function truncateField(value: string | null | undefined, maxLength: number): string {
  return String(value ?? "").trim().slice(0, maxLength);
}

/** Extract analytics article or brief slug from a localized analytics path. */
export function extractContentSlug(pathname: string): string | undefined {
  const match = String(pathname || "").match(
    /^\/(?:me|sq|en|ru)\/analytics\/(brief\/[^/?#]+|[^/?#]+)\/?$/
  );
  return match ? match[1] : undefined;
}

/** Strip query/PII from external referrers and ignore same-origin navigation. */
export function sanitizeExternalReferrer(referrer: string, currentOrigin: string): string {
  const raw = String(referrer || "").trim();
  if (!raw) {
    return "";
  }
  try {
    const parsed = new URL(raw);
    if (parsed.origin === currentOrigin) {
      return "";
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return truncateField(`${parsed.hostname}${parsed.pathname}`, 200);
  } catch {
    return "";
  }
}

function readStoredAttribution(): VisitAttribution | null {
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<VisitAttribution>;
    if (typeof parsed.landingPage !== "string") {
      return null;
    }
    return {
      landingPage: truncateField(parsed.landingPage, 200) || "/",
      referrer: truncateField(parsed.referrer, 200),
      ...(parsed.utmSource ? { utmSource: truncateField(parsed.utmSource, 120) } : {}),
      ...(parsed.utmMedium ? { utmMedium: truncateField(parsed.utmMedium, 120) } : {}),
      ...(parsed.utmCampaign ? { utmCampaign: truncateField(parsed.utmCampaign, 120) } : {}),
      ...(parsed.utmContent ? { utmContent: truncateField(parsed.utmContent, 120) } : {}),
      ...(parsed.utmTerm ? { utmTerm: truncateField(parsed.utmTerm, 120) } : {}),
    };
  } catch {
    return null;
  }
}

function writeStoredAttribution(value: VisitAttribution): void {
  try {
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage errors in strict privacy browsers.
  }
}

/** Capture first-touch landing page/referrer and latest UTM parameters for the session. */
export function captureVisitAttribution(): VisitAttribution | null {
  if (typeof window === "undefined") {
    return null;
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = truncateField(params.get("utm_source"), 120);
  const utmMedium = truncateField(params.get("utm_medium"), 120);
  const utmCampaign = truncateField(params.get("utm_campaign"), 120);
  const utmContent = truncateField(params.get("utm_content"), 120);
  const utmTerm = truncateField(params.get("utm_term"), 120);

  const existing = readStoredAttribution();
  if (existing) {
    const hasNewCoreUtm = Boolean(utmSource || utmMedium || utmCampaign);
    if (!hasNewCoreUtm) {
      return existing;
    }
    const updated: VisitAttribution = {
      landingPage: existing.landingPage,
      referrer: existing.referrer,
      ...(utmSource ? { utmSource } : existing.utmSource ? { utmSource: existing.utmSource } : {}),
      ...(utmMedium ? { utmMedium } : existing.utmMedium ? { utmMedium: existing.utmMedium } : {}),
      ...(utmCampaign
        ? { utmCampaign }
        : existing.utmCampaign
          ? { utmCampaign: existing.utmCampaign }
          : {}),
      ...(utmContent
        ? { utmContent }
        : existing.utmContent
          ? { utmContent: existing.utmContent }
          : {}),
      ...(utmTerm ? { utmTerm } : existing.utmTerm ? { utmTerm: existing.utmTerm } : {}),
    };
    writeStoredAttribution(updated);
    return updated;
  }

  const initial: VisitAttribution = {
    landingPage: truncateField(window.location.pathname, 200) || "/",
    referrer: sanitizeExternalReferrer(document.referrer, window.location.origin),
    ...(utmSource ? { utmSource } : {}),
    ...(utmMedium ? { utmMedium } : {}),
    ...(utmCampaign ? { utmCampaign } : {}),
    ...(utmContent ? { utmContent } : {}),
    ...(utmTerm ? { utmTerm } : {}),
  };
  writeStoredAttribution(initial);
  return initial;
}

/** Return full attribution context for lead submissions on the current page. */
export function getLeadAttribution(): LeadAttribution | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  const stored = captureVisitAttribution();
  const pagePath = truncateField(window.location.pathname, 200) || "/";
  const contentSlug = extractContentSlug(pagePath);
  return {
    landingPage: stored?.landingPage || pagePath,
    referrer: stored?.referrer || "",
    ...(stored?.utmSource ? { utmSource: stored.utmSource } : {}),
    ...(stored?.utmMedium ? { utmMedium: stored.utmMedium } : {}),
    ...(stored?.utmCampaign ? { utmCampaign: stored.utmCampaign } : {}),
    ...(stored?.utmContent ? { utmContent: stored.utmContent } : {}),
    ...(stored?.utmTerm ? { utmTerm: stored.utmTerm } : {}),
    pagePath,
    ...(contentSlug ? { contentSlug } : {}),
  };
}
