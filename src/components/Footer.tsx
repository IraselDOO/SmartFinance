import Link from "next/link";
import { Locale, SiteTranslation } from "@/data/content";

interface FooterProps {
  t: SiteTranslation;
  locale?: Locale;
}

export default function Footer({ t, locale = "en" }: FooterProps) {
  return (
    <footer className="sf-footer">
      <div className="office-shell sf-footer__inner">
        <div>
          <strong className="sf-brand-mark sf-brand-mark--footer">{t.companyName}</strong>
          <span>{t.footer.location}</span>
          <Link href={`/${locale}/analytics`} className="sf-footer__analytics-link">
            {t.footer.analyticsLinkLabel}
          </Link>
        </div>
        <p>
          © {new Date().getFullYear()} {t.companyName}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
