import { Locale, TRANSLATIONS } from "@/data/content";

export function detectBrowserLocale(): Locale {
  if (typeof window === "undefined") return "en";

  const saved = window.localStorage.getItem("sf_locale_v2") as Locale | null;
  if (saved && saved in TRANSLATIONS) {
    return saved;
  }

  const langs =
    window.navigator.languages && window.navigator.languages.length > 0
      ? window.navigator.languages
      : [window.navigator.language || "en"];

  for (const raw of langs) {
    const code = raw.toLowerCase();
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
  }

  return "en";
}
