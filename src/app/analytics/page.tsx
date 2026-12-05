"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { detectBrowserLocale } from "@/data/locale";

export default function AnalyticsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const locale = detectBrowserLocale();
    router.replace(`/${locale}/analytics`);
  }, [router]);

  return null;
}
