// The step-by-step guide page: the approved copy in
// content/how-to-calculate-your-destiny-matrix.json rendered as-is with the
// site's shared chrome and kit — one hero Section (level 1) with its
// call-to-action row, one Section per guide part whose items become
// equal-width Cards, and the FAQ. Same family as /methodology/: the same
// header, footer, palette and type as the rest of the site. No tool, no new
// look — this is content.
import { Cards, Faq, Section, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "@/components/native/registry";
import type { PageCta } from "@/lib/content";

function CtaRow({ ctas }: { ctas: PageCta[] }) {
  if (!ctas.length) return null;
  return (
    <p className="ss-legal-cta">
      {ctas.map((cta) => (
        <a
          key={cta.href}
          className={cta.primary ? "ss-primary primary" : "ss-quiet-link"}
          href={cta.href}
        >
          {cta.label}
        </a>
      ))}
    </p>
  );
}

export default function HowToCalculatePage({ content }: NativeRouteProps) {
  const sections = content.sections ?? [];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main">
        <Section id="intro" level={1} title={content.h1} lead={content.heroText}>
          <CtaRow ctas={content.ctas} />
          <p className="ss-legal-updated">
            Last updated: <time dateTime="2026-12-24">24 December 2026</time>
          </p>
        </Section>
        {sections.map((section) => {
          // The long-lead reading finding: a body of more than one paragraph
          // keeps its first paragraph as the section lead and the rest follow
          // as plain paragraphs in the section body, so the block stays
          // scannable with every fact kept.
          const paragraphs = (section.body ?? "").split(/\n{2,}/);
          return (
            <Section key={section.id} id={section.id} title={section.title} lead={paragraphs[0]}>
              {paragraphs.length > 1 ? paragraphs.slice(1).join("\n\n") : null}
              {section.items?.length ? (
                <Cards>
                  {section.items.map((item) => (
                    <article key={item.title} className="ss-method-card">
                      <h3>{item.title}</h3>
                      <p>{inline(item.body)}</p>
                    </article>
                  ))}
                </Cards>
              ) : null}
            </Section>
          );
        })}
        {content.faq?.length ? (
          <Section id="faq" title="Frequently asked questions">
            <Faq items={content.faq} />
          </Section>
        ) : null}
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
