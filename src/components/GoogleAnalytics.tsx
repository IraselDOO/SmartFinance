import Script from "next/script";
import { GA_MEASUREMENT_ID, isValidGaMeasurementId } from "@/lib/gtag";

export default function GoogleAnalytics() {
  if (!isValidGaMeasurementId(GA_MEASUREMENT_ID)) {
    return null;
  }

  return (
    <>
      <Script
        id="ga4-gtag-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}
