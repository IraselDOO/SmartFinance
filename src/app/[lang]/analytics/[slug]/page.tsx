import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES } from "@/data/content";
import {
  ANALYTICS_ARTICLES,
  ANALYTICS_UI,
  getArticleBySlug,
  getHreflangCode,
  isValidLocale,
} from "@/data/analytics";
import AnalyticsShell from "@/components/AnalyticsShell";
import ArticleView from "@/components/ArticleView";

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return LOCALES.flatMap((item) =>
    ANALYTICS_ARTICLES.map((article) => ({
      lang: item.code,
      slug: article.slug,
    }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};

  const article = getArticleBySlug(slug);
  if (!article) return {};

  const la = article.locales[lang];
  const languages: Record<string, string> = {};
  for (const item of LOCALES) {
    languages[getHreflangCode(item.code)] =
      `https://s-fin.me/${item.code}/analytics/${article.slug}`;
  }

  return {
    title: `${la.seoTitle} | Smart Finance`,
    description: la.seoDescription,
    alternates: {
      canonical: `https://s-fin.me/${lang}/analytics/${article.slug}`,
      languages,
    },
    openGraph: {
      title: la.seoTitle,
      description: la.seoDescription,
      url: `https://s-fin.me/${lang}/analytics/${article.slug}`,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.checkedAt,
    },
  };
}

export default async function AnalyticsArticleDetailPage({ params }: PageProps) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const ui = ANALYTICS_UI[lang];
  const la = article.locales[lang];
  const pageUrl = `https://s-fin.me/${lang}/analytics/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: la.title,
        description: la.seoDescription,
        datePublished: article.publishedAt,
        dateModified: article.checkedAt,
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
            name: la.title,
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
        <ArticleView locale={lang} article={article} />
      </AnalyticsShell>
    </>
  );
}
