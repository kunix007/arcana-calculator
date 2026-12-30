// The methodology guide page: the approved copy in content/methodology.json
// rendered as-is with the site's shared chrome and kit — one hero Section
// (level 1) with its call-to-action row, one Section per method whose items
// become equal-width Cards, and the FAQ. No tool, no new look: the same
// header, footer, palette and type as the rest of the site.
import { Fragment } from "react";
import { Cards, Faq, Section, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionTable } from "@/components/native/SectionTable";
import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "@/components/native/registry";
import type { PageCta } from "@/lib/content";

// The long-block reading finding on "What yearly arcana 10 means": its four
// paragraphs rendered as one 18-line block a visitor cannot scan. The section
// now scans — the card's first sentence is the lead and each paragraph sits
// under its own small heading. The copy itself is untouched: every fact, the
// same length; the headings only label what is already there.
const SUBHEADS: Record<string, readonly string[]> = {
  "yearly-arcana-10": [
    "In the fixed numbering",
    "Read as a year",
    "The next year's card",
    "One caution",
  ],
};

/** Everything up to the first full stop — the lead of a paragraph that continues under a subheading. */
function firstSentence(text: string): string {
  const match = text.match(/^[^.]*\.(?=\s|$)/);
  return match ? match[0] : text;
}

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
          const subs = SUBHEADS[section.id];
          // The long-block finding on this section: the lead plus the body ran
          // as one 18-line block. Each paragraph now sits under its own small
          // heading (the lead keeps only the paragraph's first sentence), so
          // the section scans. Every word of the copy stays, in order.
          const leadText = subs ? firstSentence(paragraphs[0]) : paragraphs[0];
          const rest = paragraphs.slice(1).length
            ? paragraphs.slice(1)
            : paragraphs[0].length > leadText.length
              ? [""]
              : [];
          return (
            <Section key={section.id} id={section.id} title={section.title} lead={leadText}>
              {subs && rest.length ? (
                <Fragment>
                  <h3>{subs[0]}</h3>
                  <p>{inline(paragraphs[0].slice(leadText.length).trim())}</p>
                  {rest.map((paragraph, i) => (
                    <Fragment key={i}>
                      <h3>{subs[i + 1]}</h3>
                      <p>{inline(paragraph)}</p>
                    </Fragment>
                  ))}
                </Fragment>
              ) : paragraphs.length > 1 ? (
                paragraphs.slice(1).join("\n\n")
              ) : null}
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
