"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Workflow from "@/components/Workflow";
import About from "@/components/About";
import TargetAudience from "@/components/TargetAudience";
import AnalyticsPreview from "@/components/AnalyticsPreview";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import LeadModal from "@/components/LeadModal";
import { Locale, TRANSLATIONS } from "@/data/content";
import { detectBrowserLocale } from "@/data/locale";

export default function Home() {
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string>(t.modal.costInquiryKey);

  useEffect(() => {
    setLocale(detectBrowserLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "me" ? "sr-Latn-ME" : locale;
  }, [locale]);

  const handleSelectLocale = (nextLocale: Locale) => {
    setLocale(nextLocale);
    window.localStorage.setItem("sf_locale_v2", nextLocale);
  };

  const handleOpenModal = (serviceTitle?: string) => {
    setSelectedService(serviceTitle || t.modal.costInquiryKey);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  return (
    <main className="min-h-screen flex flex-col bg-white">
      <Header
        t={t}
        locale={locale}
        onChangeLocale={handleSelectLocale}
        onOpenModal={(title) => handleOpenModal(title)}
      />

      <Hero t={t} onOpenModal={() => handleOpenModal(t.modal.costInquiryKey)} />

      <Services t={t} onSelectService={(title) => handleOpenModal(title)} />

      <Workflow t={t} />

      <About t={t} />

      <TargetAudience t={t} />

      <AnalyticsPreview locale={locale} />

      <ContactSection t={t} locale={locale} />

      <Footer t={t} locale={locale} />

      <LeadModal
        t={t}
        locale={locale}
        isOpen={modalOpen}
        onClose={handleCloseModal}
        defaultService={selectedService}
      />
    </main>
  );
}
