"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LeadModal from "@/components/LeadModal";
import { Locale, TRANSLATIONS } from "@/data/content";
import { persistLocalePreference } from "@/data/locale";
import { setUserLocale, trackLanguageChange } from "@/lib/gtag";

interface AnalyticsModalContextValue {
  openModal: (serviceTitle?: string, prefillMessage?: string) => void;
}

const AnalyticsModalContext = createContext<AnalyticsModalContextValue>({
  openModal: () => {},
});

export function useAnalyticsModal() {
  return useContext(AnalyticsModalContext);
}

interface AnalyticsShellProps {
  locale: Locale;
  children: React.ReactNode;
}

export default function AnalyticsShell({ locale, children }: AnalyticsShellProps) {
  const t = TRANSLATIONS[locale];
  const router = useRouter();
  const pathname = usePathname();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string>(t.modal.costInquiryKey);
  const [prefillMessage, setPrefillMessage] = useState<string>("");

  useEffect(() => {
    persistLocalePreference(locale);
    document.documentElement.lang = locale === "me" ? "sr-Latn-ME" : locale;
    setUserLocale(locale);
  }, [locale]);

  const handleChangeLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    persistLocalePreference(nextLocale);
    setUserLocale(nextLocale);
    trackLanguageChange({
      fromLocale: locale,
      toLocale: nextLocale,
      pagePath: pathname,
    });
    const segments = pathname.split("/");
    if (segments.length > 1) {
      segments[1] = nextLocale;
      router.push(segments.join("/"));
    } else {
      router.push(`/${nextLocale}/analytics`);
    }
  };

  const openModal = (serviceTitle?: string, message?: string) => {
    setSelectedService(serviceTitle || t.modal.costInquiryKey);
    setPrefillMessage(message || "");
    setModalOpen(true);
  };

  return (
    <AnalyticsModalContext.Provider value={{ openModal }}>
      <div className="min-h-screen flex flex-col bg-white">
        <Header
          t={t}
          locale={locale}
          onChangeLocale={handleChangeLocale}
          onOpenModal={(title) => openModal(title)}
          isSubpage
          activeNav="analytics"
        />

        <main className="sf-an-main">{children}</main>

        <Footer t={t} locale={locale} />

        <LeadModal
          t={t}
          locale={locale}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          defaultService={selectedService}
          defaultMessage={prefillMessage}
        />
      </div>
    </AnalyticsModalContext.Provider>
  );
}
