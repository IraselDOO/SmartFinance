import { Locale, LOCALES } from "@/data/content";
import {
  AnalyticsArticle,
  AnalyticsBrief,
  AnalyticsCategory,
  AnalyticsUiStrings,
} from "@/types/analytics";

import brief20261204 from "./briefs/2026-12-04.json";
import articleEpa1275 from "./articles/epa-1275-income-tax-2027.json";
import articleHotelVat from "./articles/hotel-vat-7-9-percent-initiatives.json";
import articleGppFl from "./articles/gpp-fl-annual-return-appendices-a2-a3.json";

export const ANALYTICS_BRIEFS: AnalyticsBrief[] = [
  brief20261204 as AnalyticsBrief,
];

export const ANALYTICS_ARTICLES: AnalyticsArticle[] = [
  articleEpa1275 as AnalyticsArticle,
  articleHotelVat as AnalyticsArticle,
  articleGppFl as AnalyticsArticle,
];

export function isValidLocale(value: string): value is Locale {
  return LOCALES.some((item) => item.code === value);
}

export function getHreflangCode(locale: Locale): string {
  return locale === "me" ? "sr-Latn-ME" : locale;
}

export function getLatestBrief(): AnalyticsBrief {
  return ANALYTICS_BRIEFS[0];
}

export function getBriefBySlug(slug: string): AnalyticsBrief | undefined {
  return ANALYTICS_BRIEFS.find((brief) => brief.slug === slug);
}

export function getArticleBySlug(slug: string): AnalyticsArticle | undefined {
  return ANALYTICS_ARTICLES.find((article) => article.slug === slug);
}

export function getArticlesForBrief(briefSlug: string): AnalyticsArticle[] {
  return ANALYTICS_ARTICLES.filter((article) => article.briefSlug === briefSlug);
}

export function getCategoryLabel(locale: Locale, category: AnalyticsCategory): string {
  return ANALYTICS_UI[locale].categoryLabels[category];
}

export function getBriefKeyTopics(brief: AnalyticsBrief, locale: Locale): string[] {
  const lb = brief.locales[locale];
  return [
    lb.featuredItem.title,
    lb.regulationItems[0]?.title,
    lb.practiceItems[0]?.title,
  ].filter((title): title is string => Boolean(title));
}

export const ANALYTICS_UI: Record<Locale, AnalyticsUiStrings> = {
  ru: {
    sectionTitle: "Нормативная аналитика",
    homeEyebrow: "ЕЖЕНЕДЕЛЬНЫЙ ОБЗОР · ЧЕРНОГОРИЯ",
    homeSubtitle:
      "Ключевые налоговые изменения, законопроекты и отчётные сроки для бизнеса в Черногории с прямыми ссылками на первоисточники.",
    homeReadIssue: "Читать выпуск",
    homeAllLink: "Все выпуски и разборы",
    homeLatestIssueBadge: "Актуальный выпуск",
    homeFeaturedAnalysesHeading: "Главные разборы выпуска",
    archiveEyebrow: "SMART FINANCE · АРХИВ АНАЛИТИКИ",
    archiveTitle: "Нормативная аналитика",
    archiveSubtitle:
      "Еженедельные сводки и предметные разборы по налогам, кадрам, отчётности и регулированию в Черногории.",
    archiveSeoTitle: "Нормативная аналитика Черногории | Smart Finance Doo",
    archiveSeoDescription:
      "Еженедельные обзоры законодательства Черногории, налогов, зарплат, форм отчётности и календаря сроков от команды бухгалтеров Smart Finance.",
    archiveIssueLabel: "Выпуск",
    archiveFeaturedLabel: "Свежий выпуск",
    archiveArticlesHeading: "Разборы по темам",
    archiveEmptyState: "Материалы по выбранному фильтру появятся в следующих выпусках.",
    filters: {
      all: "Все",
      briefs: "Выпуски",
      taxes: "Налоги и PDV",
      payroll: "Зарплаты",
      reporting: "Отчётность",
      calendar: "Календарь",
    },
    categoryLabels: {
      taxes: "Налоги и PDV",
      payroll: "Зарплаты",
      reporting: "Отчётность",
      regulation: "Регулирование",
      calendar: "Календарь",
    },
    breadcrumbsHome: "Главная",
    breadcrumbsAnalytics: "Нормативная аналитика",
    printButton: "Печать / PDF",
    readIssue: "Открыть выпуск",
    readBreakdown: "Читать разбор",
    partOfBrief: "В составе еженедельного выпуска",
    primarySource: "Первоисточник",
    secondarySource: "Вторичный источник",
    sourcesHeading: "Источники",
    relatedHeading: "Другие разборы этого выпуска",
    verifiedOnLabel: "Проверено:",
    backToArchive: "Все выпуски аналитики",
  },
  me: {
    sectionTitle: "Regulatorna analitika",
    homeEyebrow: "SEDMIČNI PREGLED · CRNA GORA",
    homeSubtitle:
      "Ključne poreske izmjene, predlozi zakona i rokovi izvještavanja za biznis u Crnoj Gori sa direktnim linkovima ka izvorima.",
    homeReadIssue: "Pročitaj izdanje",
    homeAllLink: "Sva izdanja i analize",
    homeLatestIssueBadge: "Aktuelno izdanje",
    homeFeaturedAnalysesHeading: "Ključne analize izdanja",
    archiveEyebrow: "SMART FINANCE · ARHIVA ANALITIKE",
    archiveTitle: "Regulatorna analitika",
    archiveSubtitle:
      "Sedmični pregledi i stručne analize iz oblasti poreza, zarada, računovodstvenog izvještavanja i regulative u Crnoj Gori.",
    archiveSeoTitle: "Regulatorna analitika Crne Gore | Smart Finance Doo",
    archiveSeoDescription:
      "Sedmični pregledi propisa u Crnoj Gori, poreza, zarada, poreskih obrazaca i rokova od tima sertifikovanih računovođa Smart Finance.",
    archiveIssueLabel: "Izdanje",
    archiveFeaturedLabel: "Najnovije izdanje",
    archiveArticlesHeading: "Analize po temama",
    archiveEmptyState: "Materijali za izabrani filter biće dodati u narednim izdanjima.",
    filters: {
      all: "Sve",
      briefs: "Izdanja",
      taxes: "Porezi i PDV",
      payroll: "Zarade",
      reporting: "Izvještavanje",
      calendar: "Kalendar",
    },
    categoryLabels: {
      taxes: "Porezi i PDV",
      payroll: "Zarade",
      reporting: "Izvještavanje",
      regulation: "Regulativa",
      calendar: "Kalendar",
    },
    breadcrumbsHome: "Početna",
    breadcrumbsAnalytics: "Regulatorna analitika",
    printButton: "Štampa / PDF",
    readIssue: "Otvori izdanje",
    readBreakdown: "Pročitaj analizu",
    partOfBrief: "Dio sedmičnog izdanja",
    primarySource: "Primarni izvor",
    secondarySource: "Sekundarni izvor",
    sourcesHeading: "Izvori",
    relatedHeading: "Ostale analize iz ovog izdanja",
    verifiedOnLabel: "Provjereno:",
    backToArchive: "Sva izdanja analitike",
  },
  sq: {
    sectionTitle: "Analitika rregullatore",
    homeEyebrow: "PËRMBLEDHJA JAVORE · MALI I ZI",
    homeSubtitle:
      "Ndryshimet kryesore tatimore, projektligjet dhe afatet e raportimit për bizneset në Mal të Zi me lidhje të drejtpërdrejta me burimet.",
    homeReadIssue: "Lexoni numrin",
    homeAllLink: "Të gjitha botimet",
    homeLatestIssueBadge: "Botimi i fundit",
    homeFeaturedAnalysesHeading: "Analizat kryesore të numrit",
    archiveEyebrow: "SMART FINANCE · ARKIVA E ANALITIKËS",
    archiveTitle: "Analitika rregullatore",
    archiveSubtitle:
      "Përmbledhje javore dhe analiza të detajuara mbi tatimet, pagat, raportimin kontabël dhe rregullimin në Mal të Zi.",
    archiveSeoTitle: "Analitika rregullatore në Mal të Zi | Smart Finance Doo",
    archiveSeoDescription:
      "Pasqyra javore e legjislacionit të Malit të Zi, tatimeve, pagave, formularëve dhe afateve nga ekipi i kontabilistëve të Smart Finance.",
    archiveIssueLabel: "Numri",
    archiveFeaturedLabel: "Numri i fundit",
    archiveArticlesHeading: "Analiza sipas temave",
    archiveEmptyState: "Materialet për filtrin e zgjedhur do të shtohen në numrat e ardhshëm.",
    filters: {
      all: "Të gjitha",
      briefs: "Numrat javorë",
      taxes: "Tatimet & TVSH",
      payroll: "Pagat",
      reporting: "Raportimi",
      calendar: "Kalendari",
    },
    categoryLabels: {
      taxes: "Tatimet & TVSH",
      payroll: "Pagat",
      reporting: "Raportimi",
      regulation: "Rregullimi",
      calendar: "Kalendari",
    },
    breadcrumbsHome: "Ballina",
    breadcrumbsAnalytics: "Analitika rregullatore",
    printButton: "Printim / PDF",
    readIssue: "Hap numrin",
    readBreakdown: "Lexoni analizën",
    partOfBrief: "Pjesë e numrit javor",
    primarySource: "Burim primar",
    secondarySource: "Burim dytësor",
    sourcesHeading: "Burimet",
    relatedHeading: "Analiza të tjera nga ky numër",
    verifiedOnLabel: "Verifikuar:",
    backToArchive: "Të gjitha botimet",
  },
  en: {
    sectionTitle: "Regulatory Insights",
    homeEyebrow: "WEEKLY BRIEF · MONTENEGRO",
    homeSubtitle:
      "Key tax updates, draft legislation, and reporting deadlines for businesses in Montenegro with direct links to primary sources.",
    homeReadIssue: "Read Issue",
    homeAllLink: "All Issues & Insights",
    homeLatestIssueBadge: "Latest Issue",
    homeFeaturedAnalysesHeading: "Key Breakdowns in This Issue",
    archiveEyebrow: "SMART FINANCE · REGULATORY ARCHIVE",
    archiveTitle: "Regulatory Insights",
    archiveSubtitle:
      "Weekly briefs and structured breakdowns covering taxes, payroll, statutory reporting, and business regulation in Montenegro.",
    archiveSeoTitle: "Montenegro Regulatory Insights | Smart Finance Doo",
    archiveSeoDescription:
      "Weekly briefs on Montenegrin tax law, payroll rules, statutory forms, and filing deadlines prepared by Smart Finance accountants.",
    archiveIssueLabel: "Issue",
    archiveFeaturedLabel: "Latest Issue",
    archiveArticlesHeading: "Topic Breakdowns",
    archiveEmptyState: "More insights for this filter will be published in upcoming issues.",
    filters: {
      all: "All",
      briefs: "Weekly Briefs",
      taxes: "Taxes & VAT",
      payroll: "Payroll",
      reporting: "Reporting",
      calendar: "Calendar",
    },
    categoryLabels: {
      taxes: "Taxes & VAT",
      payroll: "Payroll",
      reporting: "Reporting",
      regulation: "Regulation",
      calendar: "Calendar",
    },
    breadcrumbsHome: "Home",
    breadcrumbsAnalytics: "Regulatory Insights",
    printButton: "Print / PDF",
    readIssue: "Open Brief",
    readBreakdown: "Read Breakdown",
    partOfBrief: "Part of Weekly Brief",
    primarySource: "Primary source",
    secondarySource: "Secondary source",
    sourcesHeading: "Sources",
    relatedHeading: "More breakdowns from this issue",
    verifiedOnLabel: "Verified:",
    backToArchive: "All Regulatory Insights",
  },
};
