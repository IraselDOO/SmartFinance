"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight, Printer } from "lucide-react";
import { Locale, TRANSLATIONS } from "@/data/content";
import { ANALYTICS_UI } from "@/data/analytics";
import { AnalyticsBrief, BriefCard } from "@/types/analytics";
import AnalyticsStatusBadge from "@/components/AnalyticsStatusBadge";
import { useAnalyticsModal } from "@/components/AnalyticsShell";

interface BriefViewProps {
  locale: Locale;
  brief: AnalyticsBrief;
}

function BriefCardBlock({
  card,
  locale,
  readBreakdownLabel,
  secondaryLabel,
}: {
  card: BriefCard;
  locale: Locale;
  readBreakdownLabel: string;
  secondaryLabel: string;
}) {
  return (
    <article className="sf-an-brief-card">
      <div>
        <div className="sf-an-card-header-meta">
          <span className="sf-an-meta-date">{card.dateLabel}</span>
          <AnalyticsStatusBadge status={card.status} label={card.statusLabel} />
        </div>
        <h3>{card.title}</h3>
        <p>{card.summary}</p>
      </div>

      <div>
        <div className="sf-an-brief-card__action">
          <strong>{card.actionPrefix}</strong> {card.action}
        </div>
        {(card.articleSlug || card.source) && (
          <div className="sf-an-brief-card__links" style={{ marginTop: 12 }}>
            {card.articleSlug && (
              <Link
                href={`/${locale}/analytics/${card.articleSlug}`}
                className="sf-an-link sf-an-link--accent"
              >
                <span>{readBreakdownLabel}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
            {card.source && (
              <a
                href={card.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="sf-an-link"
              >
                <span>
                  {card.source.label}
                  {card.source.secondary ? ` (${secondaryLabel.toLowerCase()})` : ""}
                </span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function BriefView({ locale, brief }: BriefViewProps) {
  const ui = ANALYTICS_UI[locale];
  const t = TRANSLATIONS[locale];
  const lb = brief.locales[locale];
  const { openModal } = useAnalyticsModal();

  const consultingService =
    t.servicesSection.items.find((item) => item.id === "consulting")?.title ||
    t.servicesSection.items[0].title;

  return (
    <>
      <section className="sf-an-hero">
        <div className="office-shell">
          <nav className="sf-an-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">{ui.breadcrumbsHome}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href={`/${locale}/analytics`}>{ui.breadcrumbsAnalytics}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>
              {ui.archiveIssueLabel} #{brief.issueNumber}
            </span>
          </nav>

          <div className="sf-an-hero__top">
            <div>
              <span className="sf-an-hero__eyebrow">{lb.eyebrow}</span>
              <h1 className="sf-an-hero__title">{lb.title}</h1>
              <p className="sf-an-hero__meta">
                <span>{lb.periodLabel}</span>
                <span>·</span>
                <span>{lb.publishedLabel}</span>
              </p>
              <p className="sf-an-hero__lead">{lb.lead}</p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="sf-an-print-btn"
            >
              <Printer aria-hidden="true" />
              <span>{ui.printButton}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="sf-an-brief-body">
        <div className="office-shell">
          {/* 01 Featured */}
          <section className="sf-an-brief-section" aria-labelledby="brief-sec-01">
            <h2 id="brief-sec-01" className="sf-an-brief-section__heading">
              {lb.featuredSectionTitle}
            </h2>

            <article className="sf-an-featured-box">
              <div className="sf-an-card-header-meta">
                <span className="sf-an-meta-date">{lb.featuredItem.dateLabel}</span>
                <AnalyticsStatusBadge
                  status={lb.featuredItem.status}
                  label={lb.featuredItem.statusLabel}
                />
              </div>

              <h3>{lb.featuredItem.title}</h3>
              <p>{lb.featuredItem.summary}</p>

              <div className="sf-an-table-wrap">
                <table className="sf-an-table">
                  <thead>
                    <tr>
                      {lb.featuredItem.table.headers.map((header) => (
                        <th key={header}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lb.featuredItem.table.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="sf-an-callout">
                <strong>{lb.featuredItem.exampleLabel}</strong> {lb.featuredItem.exampleText}
              </div>

              <p style={{ marginBottom: 0 }}>
                <strong>{lb.featuredItem.actionPrefix}</strong> {lb.featuredItem.action}
              </p>

              <div className="sf-an-box-actions">
                <Link
                  href={`/${locale}/analytics/${lb.featuredItem.articleSlug}`}
                  className="sf-an-link sf-an-link--accent"
                >
                  <span>{ui.readBreakdown}</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
                <a
                  href={lb.featuredItem.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sf-an-link"
                >
                  <span>{lb.featuredItem.source.label}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </article>
          </section>

          {/* 02 Taxes & Regulation */}
          <section className="sf-an-brief-section" aria-labelledby="brief-sec-02">
            <h2 id="brief-sec-02" className="sf-an-brief-section__heading">
              {lb.regulationSectionTitle}
            </h2>
            <div className="sf-an-grid">
              {lb.regulationItems.map((card) => (
                <BriefCardBlock
                  key={card.id}
                  card={card}
                  locale={locale}
                  readBreakdownLabel={ui.readBreakdown}
                  secondaryLabel={ui.secondarySource}
                />
              ))}
            </div>
          </section>

          {/* 03 On Watch in Parliament & Government */}
          <section className="sf-an-brief-section" aria-labelledby="brief-sec-03">
            <h2 id="brief-sec-03" className="sf-an-brief-section__heading">
              {lb.parliamentSectionTitle}
            </h2>
            <p className="sf-an-watch-intro">{lb.parliamentIntro}</p>
            <div className="sf-an-watch-list">
              {lb.parliamentItems.map((item) => (
                <article key={item.id} className="sf-an-watch-row">
                  <div>
                    <span className="sf-an-watch-row__date">{item.dateLabel}</span>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <p className="sf-an-watch-row__note">{item.note}</p>
                  </div>
                  <a
                    href={item.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sf-an-link"
                  >
                    <span>{item.source.label}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </section>

          {/* 04 Accounting Practice & Calendar */}
          <section className="sf-an-brief-section" aria-labelledby="brief-sec-04">
            <h2 id="brief-sec-04" className="sf-an-brief-section__heading">
              {lb.practiceSectionTitle}
            </h2>
            <div className="sf-an-grid">
              {lb.practiceItems.map((card) => (
                <BriefCardBlock
                  key={card.id}
                  card={card}
                  locale={locale}
                  readBreakdownLabel={ui.readBreakdown}
                  secondaryLabel={ui.secondarySource}
                />
              ))}
            </div>
          </section>

          {/* 05 Economy in Numbers */}
          <section className="sf-an-brief-section" aria-labelledby="brief-sec-05">
            <h2 id="brief-sec-05" className="sf-an-brief-section__heading">
              {lb.economySectionTitle}
            </h2>
            <div className="sf-an-economy-grid">
              {lb.economyItems.map((metric) => (
                <article key={metric.label} className="sf-an-economy-card">
                  <div>
                    <div className="sf-an-economy-card__num">{metric.value}</div>
                    <p className="sf-an-economy-card__label">{metric.label}</p>
                  </div>
                  <a
                    href={metric.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sf-an-link"
                  >
                    <span>
                      {metric.sourceLabel} · {metric.sourceDate}
                    </span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </section>

          {/* CTA Band */}
          <div className="sf-an-cta-band">
            <div>
              <h2>{lb.ctaHeading}</h2>
              <p>{lb.ctaText}</p>
            </div>
            <button
              type="button"
              onClick={() => openModal(consultingService, lb.ctaPrefillMessage)}
              className="sf-button sf-button--red"
            >
              <span>{lb.ctaButton}</span>
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          {/* Public Methodology & Disclaimer */}
          <div className="sf-an-methodology">
            <strong>{lb.methodologyTitle}</strong>
            <p>{lb.methodologyText}</p>
            <p>{lb.disclaimer}</p>
          </div>
        </div>
      </div>
    </>
  );
}
