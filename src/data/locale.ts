import { Locale, TRANSLATIONS } from "@/data/content";

export const LOCALE_STORAGE_KEY = "sf_locale_v2";

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && value in TRANSLATIONS);
}

function matchLocaleCode(rawCode: string): Locale | null {
  const code = rawCode.trim().toLowerCase();
  if (!code) {
    return null;
  }
  if (
    code.startsWith("me") ||
    code.startsWith("cnr") ||
    code.startsWith("sr") ||
    code.startsWith("hr") ||
    code.startsWith("bs")
  ) {
    return "me";
  }
  if (code.startsWith("sq") || code.startsWith("al")) {
    return "sq";
  }
  if (code.startsWith("ru") || code.startsWith("uk") || code.startsWith("be")) {
    return "ru";
  }
  if (code.startsWith("en")) {
    return "en";
  }
  return null;
}

/** Resolve site locale from an HTTP Accept-Language header, honoring q-weights. */
export function resolveLocaleFromAcceptLanguage(
  headerValue: string | null | undefined
): Locale {
  if (!headerValue) {
    return "en";
  }

  const parsed = headerValue
    .split(",")
    .map((part, index) => {
      const [langPart, ...params] = part.trim().split(";");
      let q = 1;
      for (const param of params) {
        const match = param.trim().match(/^q=([0-9.]+)$/i);
        if (match) {
          const parsedQ = Number.parseFloat(match[1]);
          if (Number.isFinite(parsedQ)) {
            q = parsedQ;
          }
        }
      }
      return { lang: langPart.trim(), q, index };
    })
    .filter((item) => item.lang && item.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const item of parsed) {
    const matched = matchLocaleCode(item.lang);
    if (matched) {
      return matched;
    }
  }

  return "en";
}

/** Persist chosen locale in both localStorage and a cookie for server redirects. */
export function persistLocalePreference(locale: Locale): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors in strict privacy browsers.
  }
  try {
    document.cookie = `${LOCALE_STORAGE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie errors if blocked.
  }
}

export function detectBrowserLocale(): Locale {
  if (typeof window === "undefined") return "en";

  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSupportedLocale(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors.
  }

  const langs =
    window.navigator.languages && window.navigator.languages.length > 0
      ? window.navigator.languages
      : [window.navigator.language || "en"];

  for (const raw of langs) {
    const matched = matchLocaleCode(raw);
    if (matched) {
      return matched;
    }
  }

  return "en";
}
