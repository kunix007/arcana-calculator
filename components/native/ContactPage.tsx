// The contact page: the form sits where the eye lands, first screen, with the
// "what to write about" guidance beside it; then what to include, then what the
// site cannot help with. The approved closing action returns to the calculator.
import { inline, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { ContactForm } from "@/components/native/ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "@/components/native/registry";

export default function ContactPage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  const sections = content.sections ?? [];
  const hero = sections[0]; // "what-to-write": the first screen's guidance
  const rest = sections.slice(1);
  const backCta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main" className="ss-contact">
        {hero ? (
          <section id={hero.id} className="ss-section ss-lines ss-contact-hero" aria-labelledby="contact-title">
            <div className="ss-container ss-contact-grid">
              <div className="ss-contact-intro">
                <h1 id="contact-title">{content.h1}</h1>
                <p className="ss-contact-lede">{inline(content.heroText)}</p>
              </div>
              <ContactForm strings={t} />
              <div className="ss-contact-guidance">
                <Points
                  items={hero.items?.map((s) => ({ title: s.title, text: s.body })) ?? []}
                />
              </div>
            </div>
          </section>
        ) : null}
        {rest.map((section) =>
          section.items?.length ? (
            <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
              <Points items={section.items.map((s) => ({ title: s.title, text: s.body }))} />
            </Section>
          ) : (
            <Section key={section.id} id={section.id} title={section.title} lead={section.body} />
          ),
        )}
        {backCta ? (
          <section className="ss-section ss-lines" aria-label={backCta.label}>
            <div className="ss-container">
              <p className="ss-contact-back">
                <a href={backCta.href}>{backCta.label}</a>.
              </p>
            </div>
          </section>
        ) : null}
        {/* The SEO strategy commits this page to a visible freshness marker. */}
        <p className="ss-legal-updated ss-home-updated">
          Last updated: <time dateTime="2026-12-24">24 December 2026</time>
        </p>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
