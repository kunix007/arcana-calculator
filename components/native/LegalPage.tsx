// The legal pages' shared body (privacy, terms, cookies, disclaimer): the
// policy's own sections in content order, the approved CTA back to the tool,
// and the version date stated once at the bottom, as the terms copy promises.
import { inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "@/components/native/registry";
import type { PageContent } from "@/lib/content";

const UPDATED = "2026-12-24";

export function LegalBody({ content }: { content: PageContent }) {
  return (
    <div className="ss-container ss-legal-body">
      <h1>{content.h1}</h1>
      <p className="ss-legal-hero">{inline(content.heroText)}</p>
      <p className="ss-legal-cta">
        {(content.ctas ?? []).map((cta) => (
          <a key={cta.href} className={`ss-${cta.primary ? "primary" : "quiet-link"}`} href={cta.href}>
            {cta.label}
          </a>
        ))}
      </p>
      {(content.sections ?? []).map((section) => (
        <section key={section.id} id={section.id} className="ss-legal-section">
          <h2>{section.title}</h2>
          <p>{inline(section.body)}</p>
          {section.items?.map((item) => (
            <div key={item.title} className="ss-legal-item">
              <h3>{item.title}</h3>
              <p>{inline(item.body)}</p>
            </div>
          ))}
        </section>
      ))}
      <p className="ss-legal-back">
        Questions about anything on this page? <a href="/contact/">Write to us</a> — or{" "}
        <a href="/">run the birth card calculator</a>.
      </p>
      <p className="ss-legal-updated">
        Last updated: <time dateTime={UPDATED}>24 December 2026</time>
      </p>
    </div>
  );
}

export function LegalPageRoute({ content, path }: NativeRouteProps & { path?: string }) {
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main" className="ss-legal ss-lines">
        <LegalBody content={content} />
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
