import { Locale } from "@/data/content";

export type AnalyticsCategory = "taxes" | "payroll" | "reporting" | "regulation" | "calendar";

export type AnalyticsStatus =
  | "draft_bill"
  | "in_force"
  | "parliament_agenda"
  | "deadline"
  | "guidance";

export interface SourceLink {
  label: string;
  url: string;
  secondary?: boolean;
}

export interface RateTable {
  headers: string[];
  rows: string[][];
}

export interface BriefCard {
  id: string;
  dateLabel: string;
  status: AnalyticsStatus;
  statusLabel: string;
  category: AnalyticsCategory;
  title: string;
  summary: string;
  actionPrefix: string;
  action: string;
  articleSlug?: string;
  source?: SourceLink;
}

export interface BriefFeaturedItem {
  dateLabel: string;
  status: AnalyticsStatus;
  statusLabel: string;
  category: AnalyticsCategory;
  title: string;
  summary: string;
  table: RateTable;
  exampleLabel: string;
  exampleText: string;
  actionPrefix: string;
  action: string;
  articleSlug: string;
  source: SourceLink;
}

export interface ParliamentWatchItem {
  id: string;
  dateLabel: string;
  title: string;
  summary: string;
  note: string;
  source: SourceLink;
}

export interface EconomicIndicator {
  value: string;
  label: string;
  sourceLabel: string;
  sourceDate: string;
  sourceUrl: string;
}

export interface LocalizedBrief {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  periodLabel: string;
  publishedLabel: string;
  lead: string;
  featuredSectionTitle: string;
  featuredItem: BriefFeaturedItem;
  regulationSectionTitle: string;
  regulationItems: BriefCard[];
  parliamentSectionTitle: string;
  parliamentIntro: string;
  parliamentItems: ParliamentWatchItem[];
  practiceSectionTitle: string;
  practiceItems: BriefCard[];
  economySectionTitle: string;
  economyItems: EconomicIndicator[];
  ctaHeading: string;
  ctaText: string;
  ctaButton: string;
  ctaPrefillMessage: string;
  methodologyTitle: string;
  methodologyText: string;
  disclaimer: string;
}

export interface AnalyticsBrief {
  slug: string;
  issueNumber: number;
  publishedAt: string;
  periodStart: string;
  periodEnd: string;
  featuredArticleSlugs: string[];
  locales: Record<Locale, LocalizedBrief>;
}

export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: RateTable;
}

export interface LocalizedArticle {
  seoTitle: string;
  seoDescription: string;
  dateLabel: string;
  statusLabel: string;
  categoryLabel: string;
  audienceTags: string[];
  title: string;
  lead: string;
  sections: ArticleSection[];
  exampleBox?: {
    title: string;
    text: string;
  };
  actionBox: {
    title: string;
    items: string[];
  };
  ctaHeading: string;
  ctaText: string;
  ctaButton: string;
  ctaPrefillMessage: string;
  editorialSignature: string;
  disclaimer: string;
  sources: SourceLink[];
}

export interface AnalyticsArticle {
  slug: string;
  briefSlug: string;
  publishedAt: string;
  checkedAt: string;
  status: AnalyticsStatus;
  category: AnalyticsCategory;
  relatedServiceId: string;
  locales: Record<Locale, LocalizedArticle>;
}

export interface AnalyticsUiStrings {
  sectionTitle: string;
  homeEyebrow: string;
  homeSubtitle: string;
  homeReadIssue: string;
  homeAllLink: string;
  homeLatestIssueBadge: string;
  homeFeaturedAnalysesHeading: string;
  archiveEyebrow: string;
  archiveTitle: string;
  archiveSubtitle: string;
  archiveSeoTitle: string;
  archiveSeoDescription: string;
  archiveIssueLabel: string;
  archiveFeaturedLabel: string;
  archiveArticlesHeading: string;
  archiveEmptyState: string;
  filters: {
    all: string;
    briefs: string;
    taxes: string;
    payroll: string;
    reporting: string;
    calendar: string;
  };
  categoryLabels: Record<AnalyticsCategory, string>;
  breadcrumbsHome: string;
  breadcrumbsAnalytics: string;
  printButton: string;
  readIssue: string;
  readBreakdown: string;
  partOfBrief: string;
  primarySource: string;
  secondarySource: string;
  sourcesHeading: string;
  relatedHeading: string;
  verifiedOnLabel: string;
  backToArchive: string;
}
