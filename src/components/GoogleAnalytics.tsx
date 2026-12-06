"use client";

import { useEffect } from "react";
import { captureVisitAttribution } from "@/lib/attribution";
import {
  GA_MEASUREMENT_ID,
  isAllowedGaHost,
  isValidGaMeasurementId,
  resolveInternalTrafficFlag,
} from "@/lib/gtag";

export default function GoogleAnalytics() {
  useEffect(() => {
    // Capture UTMs/referrer on every host so Telegram lead alerts still have source context.
    captureVisitAttribution();

    if (
      !isValidGaMeasurementId(GA_MEASUREMENT_ID) ||
      !isAllowedGaHost(window.location.hostname)
    ) {
      return;
    }

    if (window.__sfGaInitialized || document.getElementById("ga4-gtag-src")) {
      return;
    }
    window.__sfGaInitialized = true;

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }

    const isInternal = resolveInternalTrafficFlag();
    window.gtag("js", new Date());
    window.gtag(
      "config",
      GA_MEASUREMENT_ID,
      isInternal ? { traffic_type: "internal" } : {}
    );

    const script = document.createElement("script");
    script.id = "ga4-gtag-src";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }, []);

  return null;
}
