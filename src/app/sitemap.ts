import type { MetadataRoute } from "next";
import { LOCALES } from "@/data/content";
import {
  ANALYTICS_ARTICLES,
  ANALYTICS_BRIEFS,
  getHreflangCode,
} from "@/data/analytics";

const BASE_URL = "https://s-fin.me";

function buildLanguageAlternates(buildPath: (code: string) => string) {
  const languages: Record<string, string> = {};
  for (const item of LOCALES) {
    languages[getHreflangCode(item.code)] = `${BASE_URL}${buildPath(item.code)}`;
  }
  return { languages };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date("2026-12-04"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  const archiveAlternates = buildLanguageAlternates((code) => `/${code}/analytics`);
  for (const item of LOCALES) {
    entries.push({
      url: `${BASE_URL}/${item.code}/analytics`,
      lastModified: new Date("2026-12-04"),
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: archiveAlternates,
    });
  }

  for (const brief of ANALYTICS_BRIEFS) {
    const alternates = buildLanguageAlternates(
      (code) => `/${code}/analytics/brief/${brief.slug}`
    );
    for (const item of LOCALES) {
      entries.push({
        url: `${BASE_URL}/${item.code}/analytics/brief/${brief.slug}`,
        lastModified: new Date(brief.publishedAt),
        changeFrequency: "weekly",
        priority: 0.85,
        alternates,
      });
    }
  }

  for (const article of ANALYTICS_ARTICLES) {
    const alternates = buildLanguageAlternates(
      (code) => `/${code}/analytics/${article.slug}`
    );
    for (const item of LOCALES) {
      entries.push({
        url: `${BASE_URL}/${item.code}/analytics/${article.slug}`,
        lastModified: new Date(article.checkedAt),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates,
      });
    }
  }

  return entries;
}
