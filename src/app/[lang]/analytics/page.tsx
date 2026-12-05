import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES } from "@/data/content";
import { ANALYTICS_UI, getHreflangCode, isValidLocale } from "@/data/analytics";
import AnalyticsShell from "@/components/AnalyticsShell";
import AnalyticsArchiveView from "@/components/AnalyticsArchiveView";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((item) => ({ lang: item.code }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};

  const ui = ANALYTICS_UI[lang];
  const languages: Record<string, string> = {};
  for (const item of LOCALES) {
    languages[getHreflangCode(item.code)] = `https://s-fin.me/${item.code}/analytics`;
  }

  return {
    title: ui.archiveSeoTitle,
    description: ui.archiveSeoDescription,
    alternates: {
      canonical: `https://s-fin.me/${lang}/analytics`,
      languages,
    },
    openGraph: {
      title: ui.archiveSeoTitle,
      description: ui.archiveSeoDescription,
      url: `https://s-fin.me/${lang}/analytics`,
      type: "website",
    },
  };
}

export default async function LocalizedAnalyticsArchivePage({ params }: PageProps) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  return (
    <AnalyticsShell locale={lang}>
      <AnalyticsArchiveView locale={lang} />
    </AnalyticsShell>
  );
}
