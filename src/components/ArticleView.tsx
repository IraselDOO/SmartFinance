"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { Locale, TRANSLATIONS } from "@/data/content";
import { ANALYTICS_ARTICLES, ANALYTICS_UI, getBriefBySlug } from "@/data/analytics";
import { AnalyticsArticle } from "@/types/analytics";
import AnalyticsStatusBadge from "@/components/AnalyticsStatusBadge";
import { useAnalyticsModal } from "@/components/AnalyticsShell";

interface ArticleViewProps {
  locale: Locale;
  article: AnalyticsArticle;
}

export default function ArticleView({ locale, article }: ArticleViewProps) {
  const ui = ANALYTICS_UI[locale];
  const t = TRANSLATIONS[locale];
  const la = article.locales[locale];
  const parentBrief = getBriefBySlug(article.briefSlug);
  const { openModal } = useAnalyticsModal();

  const relatedService =
    t.servicesSection.items.find((item) => item.id === article.relatedServiceId)?.title ||
    t.servicesSection.items[0].title;

  const relatedArticles = ANALYTICS_ARTICLES.filter(
    (item) => item.slug !== article.slug
  ).slice(0, 2);

  return (
    <div className="sf-an-article-page">
      <div className="office-shell sf-an-article-shell">
        <nav
          className="sf-an-breadcrumbs sf-an-breadcrumbs--light"
          aria-label="Breadcrumb"
        >
          <Link href="/">{ui.breadcrumbsHome}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href={`/${locale}/analytics`}>{ui.breadcrumbsAnalytics}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{la.categoryLabel}</span>
        </nav>

        {parentBrief && (
          <Link
            href={`/${locale}/analytics/brief/${parentBrief.slug}`}
            className="sf-an-article__back-pill"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>
              {ui.partOfBrief} #{parentBrief.issueNumber} ({parentBrief.locales[locale].periodLabel})
            </span>
          </Link>
        )}

        <article className="sf-an-article-card">
          <div className="sf-an-article__meta">
            <span>{la.dateLabel}</span>
            <AnalyticsStatusBadge status={article.status} label={la.statusLabel} />
            <span>{la.categoryLabel}</span>
            <span>
              {ui.verifiedOnLabel} {article.checkedAt}
            </span>
          </div>

          <h1 className="sf-an-article__title">{la.title}</h1>

          <div className="sf-an-article__tags">
            {la.audienceTags.map((tag) => (
              <span key={tag} className="sf-an-tag">
                {tag}
              </span>
            ))}
          </div>

          <p className="sf-an-article__lead">{la.lead}</p>

          {la.sections.map((section) => (
            <section key={section.heading} className="sf-an-article__section">
              <h2>{section.heading}</h2>

              {section.paragraphs?.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}

              {section.bullets && section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="sf-an-table-wrap">
                  <table className="sf-an-table">
                    <thead>
                      <tr>
                        {section.table.headers.map((header) => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}

          {la.exampleBox && (
            <div className="sf-an-callout">
              <strong style={{ display: "block", marginBottom: 4 }}>
                {la.exampleBox.title}
              </strong>
              <span>{la.exampleBox.text}</span>
            </div>
          )}

          <div className="sf-an-action-box">
            <h2>{la.actionBox.title}</h2>
            <ul>
              {la.actionBox.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="sf-an-sources-box">
            <h3>{ui.sourcesHeading}</h3>
            <div className="sf-an-sources-list">
              {la.sources.map((source) => (
                <div key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sf-an-link"
                  >
                    <span>{source.label}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                  <span className="sf-an-source-badge">
                    {source.secondary ? ui.secondarySource : ui.primarySource}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="sf-an-article__signature">
            <strong>{la.editorialSignature}</strong>
            <span>{la.disclaimer}</span>
          </div>
        </article>

        <div className="sf-an-cta-band" style={{ marginTop: 24 }}>
          <div>
            <h2>{la.ctaHeading}</h2>
            <p>{la.ctaText}</p>
          </div>
          <button
            type="button"
            onClick={() => openModal(relatedService, la.ctaPrefillMessage)}
            className="sf-button sf-button--red"
          >
            <span>{la.ctaButton}</span>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>

        {relatedArticles.length > 0 && (
          <section className="sf-an-related" aria-labelledby="related-heading">
            <h2 id="related-heading" className="sf-an-section-label">
              {ui.relatedHeading}
            </h2>
            <div className="sf-an-related__grid">
              {relatedArticles.map((rel) => {
                const lr = rel.locales[locale];
                return (
                  <Link
                    key={rel.slug}
                    href={`/${locale}/analytics/${rel.slug}`}
                    className="sf-an-card"
                  >
                    <div>
                      <div className="sf-an-card__top">
                        <span className="sf-an-card__date">{lr.dateLabel}</span>
                        <AnalyticsStatusBadge status={rel.status} label={lr.statusLabel} />
                      </div>
                      <h3 className="sf-an-card__title">{lr.title}</h3>
                    </div>
                    <div className="sf-an-card__footer">
                      <span>{ui.readBreakdown}</span>
                      <ArrowRight aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <div style={{ marginTop: 24 }}>
          <Link href={`/${locale}/analytics`} className="sf-an-link">
            <ArrowLeft aria-hidden="true" />
            <span>{ui.backToArchive}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
