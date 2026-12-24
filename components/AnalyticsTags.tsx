"use client";

// The owner's analytics tags (lib/site-config.json, key analyticsTags), loaded
// on the production build only — the preview (NEXT_PUBLIC_BUILD_ENV=preview)
// stays unmeasured. The component renders nothing: in one effect it appends
// each configured tag's loader to document.head. The vendors' bootstrap runs
// as ordinary statements here, never as script text, so the CSP manifest needs
// no hash for it. Script URLs are only the measurement hosts worker.mjs's
// withMeasurementHosts already allows in script-src and connect-src; the GA4
// measurement id is a public identifier that pages carry as they are. A
// component that creates script elements names no other address.
import { useEffect } from "react";
import type { SiteConfig } from "@/lib/site-config";

type AnalyticsTagSet = NonNullable<SiteConfig["analyticsTags"]>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __analyticsTagsLoaded?: string[];
  }
}

function appendScript(src: string, attributes: Record<string, string>, async: boolean) {
  // Skip a tag already on the page, so a re-mounted loader never duplicates one.
  window.__analyticsTagsLoaded ||= [];
  if (window.__analyticsTagsLoaded.includes(src)) return;
  const script = document.createElement("script");
  script.src = src;
  if (async) script.async = true;
  else script.defer = true;
  for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  document.head.appendChild(script);
  window.__analyticsTagsLoaded.push(src);
}

export function AnalyticsTags({ tags }: { tags: AnalyticsTagSet | null | undefined }): null {
  useEffect(() => {
    // Only the explicit production compile measures; the preview never does.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (!tags) return;

    // GA4: the gtag bootstrap, then gtag/js with the measurement id.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`, {}, true);
    }

    // Microsoft Clarity.
    if (tags.clarity) {
      window.clarity = window.clarity || function clarity(...args: unknown[]) {
        (window.clarity!.q = window.clarity!.q || []).push(args);
      };
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`, {}, true);
    }

    // Google Tag Manager.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`, {}, true);
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    if (tags.cloudflare) {
      appendScript(
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }) },
        false,
      );
    }

    // Plausible: src comes from the config, never written here; skip an invalid URL.
    const plausible = tags.plausible;
    if (plausible?.src) {
      try {
        if (new URL(plausible.src).protocol === "https:") {
          appendScript(plausible.src, plausible.domain ? { "data-domain": plausible.domain } : {}, false);
        }
      } catch {
        // Not a parsable URL: skip the tag rather than guess an address.
      }
    }
  }, [tags]);

  return null;
}
