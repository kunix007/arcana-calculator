// The methodology guide page: the approved copy in content/methodology.json
// rendered as-is with the site's shared chrome and kit — one hero Section
// (level 1) with its call-to-action row, one Section per method whose items
// become equal-width Cards, and the FAQ. No tool, no new look: the same
// header, footer, palette and type as the rest of the site.
import { Cards, Faq, Section, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionTable } from "@/components/native/SectionTable";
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

export default function MethodologyPage({ content }: NativeRouteProps) {
  const sections = content.sections ?? [];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main">
        <Section id="intro" level={1} title={content.h1} lead={content.heroText}>
          <CtaRow ctas={content.ctas} />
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
              {section.table ? <SectionTable table={section.table} /> : null}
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
