import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Locale } from "@/data/content";
import {
  ANALYTICS_UI,
  getArticlesForBrief,
  getBriefKeyTopics,
  getCategoryLabel,
  getLatestBrief,
} from "@/data/analytics";
import AnalyticsStatusBadge from "@/components/AnalyticsStatusBadge";

interface AnalyticsPreviewProps {
  locale: Locale;
}

export default function AnalyticsPreview({ locale }: AnalyticsPreviewProps) {
  const ui = ANALYTICS_UI[locale];
  const brief = getLatestBrief();
  const lb = brief.locales[locale];
  const articles = getArticlesForBrief(brief.slug).slice(0, 3);

  const briefHighlights = getBriefKeyTopics(brief, locale);

  return (
    <section
      id="analytics"
      className="sf-section sf-an-home"
      aria-labelledby="analytics-home-title"
    >
      <div className="office-shell">
        <div className="sf-an-home__head">
          <div>
            <h2 id="analytics-home-title" className="sf-heading">
              {ui.sectionTitle}
            </h2>
            <p className="sf-an-home__sub">{ui.homeSubtitle}</p>
          </div>

          <Link href={`/${locale}/analytics`} className="sf-an-home__all">
            <span>{ui.homeAllLink}</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        <div className="sf-an-home__grid">
          <article className="sf-an-home__brief">
            <div>
              <div className="sf-an-home__eyebrow-row">
                <span className="sf-an-home__eyebrow">
                  {ui.homeEyebrow} · {ui.archiveIssueLabel} #{brief.issueNumber}
                </span>
                <span className="sf-an-home__period">{lb.periodLabel}</span>
              </div>

              <h3 className="sf-an-home__brief-title">{lb.title}</h3>
              <p className="sf-an-home__brief-lead">{lb.lead}</p>

              <ul className="sf-an-home__highlights">
                {briefHighlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="sf-an-home__brief-foot">
              <Link
                href={`/${locale}/analytics/brief/${brief.slug}`}
                className="sf-button sf-button--red sf-an-home__brief-cta"
              >
                <span>{ui.homeReadIssue}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </article>

          <div className="sf-an-home__cards">
            <p className="sf-an-home__cards-label">{ui.homeFeaturedAnalysesHeading}</p>

            {articles.map((article) => {
              const la = article.locales[locale];
              return (
                <Link
                  key={article.slug}
                  href={`/${locale}/analytics/${article.slug}`}
                  className="sf-an-home__card"
                >
                  <div>
                    <div className="sf-an-home__card-meta">
                      <span>{la.dateLabel}</span>
                      <AnalyticsStatusBadge status={article.status} label={la.statusLabel} />
                      <span>{getCategoryLabel(locale, article.category)}</span>
                    </div>
                    <h3 className="sf-an-home__card-title">{la.title}</h3>
                    <p className="sf-an-home__card-lead">{la.lead}</p>
                  </div>
                  <span className="sf-an-home__card-more">
                    <span>{ui.readBreakdown}</span>
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
