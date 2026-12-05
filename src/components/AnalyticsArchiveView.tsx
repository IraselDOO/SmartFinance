"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Locale } from "@/data/content";
import {
  ANALYTICS_ARTICLES,
  ANALYTICS_BRIEFS,
  ANALYTICS_UI,
  getBriefKeyTopics,
  getCategoryLabel,
} from "@/data/analytics";
import AnalyticsStatusBadge from "@/components/AnalyticsStatusBadge";

type FilterKey = "all" | "briefs" | "taxes" | "payroll" | "reporting" | "calendar";

interface AnalyticsArchiveViewProps {
  locale: Locale;
}

export default function AnalyticsArchiveView({ locale }: AnalyticsArchiveViewProps) {
  const ui = ANALYTICS_UI[locale];
  const [filter, setFilter] = useState<FilterKey>("all");

  const filterKeys: FilterKey[] = ["all", "briefs", "taxes", "payroll", "reporting", "calendar"];
  const showBriefs = filter === "all" || filter === "briefs";

  const filteredArticles =
    filter === "briefs"
      ? []
      : filter === "all"
        ? ANALYTICS_ARTICLES
        : ANALYTICS_ARTICLES.filter((article) => article.category === filter);

  return (
    <>
      <section className="sf-an-hero">
        <div className="office-shell">
          <nav className="sf-an-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">{ui.breadcrumbsHome}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>{ui.breadcrumbsAnalytics}</span>
          </nav>

          <div className="sf-an-hero__top">
            <div>
              <span className="sf-an-hero__eyebrow">{ui.archiveEyebrow}</span>
              <h1 className="sf-an-hero__title">{ui.archiveTitle}</h1>
              <p className="sf-an-hero__lead">{ui.archiveSubtitle}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sf-an-archive">
        <div className="office-shell">
          <div className="sf-an-filters" role="group" aria-label={ui.archiveTitle}>
            {filterKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`sf-an-filter-btn ${
                  filter === key ? "sf-an-filter-btn--active" : ""
                }`}
                aria-pressed={filter === key}
              >
                {ui.filters[key]}
              </button>
            ))}
          </div>

          {showBriefs &&
            ANALYTICS_BRIEFS.map((brief) => {
              const lb = brief.locales[locale];
              const topics = getBriefKeyTopics(brief, locale);
              return (
                <article key={brief.slug} className="sf-an-archive-brief">
                  <div>
                    <span className="sf-an-archive-brief__eyebrow">
                      {ui.archiveFeaturedLabel} · {ui.archiveIssueLabel} #{brief.issueNumber}
                    </span>
                    <h2 className="sf-an-archive-brief__title">{lb.title}</h2>
                    <p className="sf-an-archive-brief__meta">
                      {lb.periodLabel} · {lb.publishedLabel}
                    </p>
                    <p className="sf-an-archive-brief__lead">{lb.lead}</p>
                    <Link
                      href={`/${locale}/analytics/brief/${brief.slug}`}
                      className="sf-button sf-button--red"
                      style={{ textDecoration: "none" }}
                    >
                      <span>{ui.readIssue}</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>

                  <ol className="sf-an-archive-brief__topics">
                    {topics.map((topic, idx) => (
                      <li key={topic} className="sf-an-archive-brief__topic-item">
                        <span className="sf-an-archive-brief__topic-num">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="sf-an-archive-brief__topic-text">{topic}</span>
                      </li>
                    ))}
                  </ol>
                </article>
              );
            })}

          {filter !== "briefs" && (
            <>
              <h2 className="sf-an-section-label">{ui.archiveArticlesHeading}</h2>

              {filteredArticles.length === 0 ? (
                <div className="sf-an-empty">{ui.archiveEmptyState}</div>
              ) : (
                <div className="sf-an-grid">
                  {filteredArticles.map((article) => {
                    const la = article.locales[locale];
                    return (
                      <Link
                        key={article.slug}
                        href={`/${locale}/analytics/${article.slug}`}
                        className="sf-an-card"
                      >
                        <div>
                          <div className="sf-an-card__top">
                            <span className="sf-an-card__date">{la.dateLabel}</span>
                            <AnalyticsStatusBadge status={article.status} label={la.statusLabel} />
                          </div>

                          <h3 className="sf-an-card__title">{la.title}</h3>
                          <p className="sf-an-card__excerpt">{la.lead}</p>
                        </div>

                        <div>
                          <div className="sf-an-card__tags" style={{ marginBottom: 14 }}>
                            <span className="sf-an-tag">
                              {getCategoryLabel(locale, article.category)}
                            </span>
                            {la.audienceTags.slice(0, 2).map((tag) => (
                              <span key={tag} className="sf-an-tag">
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="sf-an-card__footer">
                            <span>{ui.readBreakdown}</span>
                            <ArrowRight aria-hidden="true" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
