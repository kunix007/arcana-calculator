// The contact page: the form sits where the eye lands (right under one line
// of introduction), then what to write about, then what the site cannot help
// with. The way back into the tool closes the page.
import { inline, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { ContactForm } from "@/components/native/ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "@/components/native/registry";

export default function ContactPage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main" className="ss-contact">
        <article className="ss-container">
        <div className="ss-contact-grid">
          <div className="ss-contact-intro">
            <h1>{content.h1}</h1>
            <p className="ss-contact-lede">{inline(content.heroText)}</p>
            <p className="ss-contact-back">
              {t.contactBackText} <a href="/">{t.contactBackAction}</a>.
            </p>
          </div>
          <ContactForm strings={t} />
        </div>
        {(content.sections ?? []).map((section) =>
          section.items?.length ? (
            <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
              <Points items={section.items.map((s) => ({ title: s.title, text: s.body }))} />
            </Section>
          ) : (
            <Section key={section.id} id={section.id} title={section.title} lead={section.body} />
          ),
        )}
        </article>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
