import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  LOCALE_STORAGE_KEY,
  isSupportedLocale,
  resolveLocaleFromAcceptLanguage,
} from "@/data/locale";

export default async function AnalyticsRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_STORAGE_KEY)?.value;

  const locale = isSupportedLocale(cookieLocale)
    ? cookieLocale
    : resolveLocaleFromAcceptLanguage((await headers()).get("accept-language"));

  const resolvedParams = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedParams)) {
    if (typeof value === "string") {
      query.append(key, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        query.append(key, item);
      }
    }
  }

  const qs = query.toString();
  redirect(`/${locale}/analytics${qs ? `?${qs}` : ""}`);
}
