import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES } from "@/data/content";
import {
  ANALYTICS_BRIEFS,
  ANALYTICS_UI,
  getBriefBySlug,
  getHreflangCode,
  isValidLocale,
} from "@/data/analytics";
import AnalyticsShell from "@/components/AnalyticsShell";
import BriefView from "@/components/BriefView";

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return LOCALES.flatMap((item) =>
    ANALYTICS_BRIEFS.map((brief) => ({
      lang: item.code,
      slug: brief.slug,
    }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};

  const brief = getBriefBySlug(slug);
  if (!brief) return {};

  const lb = brief.locales[lang];
  const languages: Record<string, string> = {};
  for (const item of LOCALES) {
    languages[getHreflangCode(item.code)] =
      `https://s-fin.me/${item.code}/analytics/brief/${brief.slug}`;
  }

  return {
    title: lb.seoTitle,
    description: lb.seoDescription,
    alternates: {
      canonical: `https://s-fin.me/${lang}/analytics/brief/${brief.slug}`,
      languages,
    },
    openGraph: {
      title: lb.seoTitle,
      description: lb.seoDescription,
      url: `https://s-fin.me/${lang}/analytics/brief/${brief.slug}`,
      type: "article",
      publishedTime: brief.publishedAt,
    },
  };
}

export default async function BriefDetailPage({ params }: PageProps) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  const brief = getBriefBySlug(slug);
  if (!brief) {
    notFound();
  }

  const ui = ANALYTICS_UI[lang];
  const lb = brief.locales[lang];
  const pageUrl = `https://s-fin.me/${lang}/analytics/brief/${brief.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: lb.title,
        description: lb.seoDescription,
        datePublished: brief.publishedAt,
        dateModified: brief.publishedAt,
        inLanguage: getHreflangCode(lang),
        mainEntityOfPage: pageUrl,
        author: {
          "@type": "Organization",
          name: "Smart Finance Doo",
          url: "https://s-fin.me",
        },
        publisher: {
          "@type": "Organization",
          name: "Smart Finance Doo",
          logo: {
            "@type": "ImageObject",
            url: "https://s-fin.me/images/logo-icon.png",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: ui.breadcrumbsHome,
            item: "https://s-fin.me/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: ui.breadcrumbsAnalytics,
            item: `https://s-fin.me/${lang}/analytics`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${ui.archiveIssueLabel} #${brief.issueNumber}`,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AnalyticsShell locale={lang}>
        <BriefView locale={lang} brief={brief} />
      </AnalyticsShell>
    </>
  );
}
