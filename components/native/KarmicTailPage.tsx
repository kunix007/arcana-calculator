// The karmic tail calculator page: the tool is the first screen (HeroTool:
// h1, tool, intro under it), then the approved sections in content order with
// their tables, the FAQ, and the closing action back to the tool.
import { Closing, Faq, HeroTool, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { KarmicTailTool } from "@/components/native/KarmicTailTool";
import { uiStringsFor } from "@/lib/ui-strings";
import { SectionTable } from "@/components/native/SectionTable";
import type { NativeRouteProps } from "@/components/native/registry";

const SELF = "/karmic-tail-calculator/";

export default function KarmicTailPage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  const sections = content.sections ?? [];
  const faqSection = sections.find((s) => s.id === "faq");
  // Same long-lead treatment as the content sections: the FAQ section's own
  // body keeps its first paragraph as the lead, the rest follow as paragraphs.
  const faqParagraphs = (faqSection?.body ?? "").split(/\n{2,}/);
  const closing = sections.find((s) => s.id === "closing");
  const contentSections = sections.filter((s) => s.id !== "faq" && s.id !== "closing");
  const ctas = content.ctas ?? [];
  const primary = ctas[0];
  const secondary = ctas[1];
  const hrefFor = (cta?: { label?: string; href?: string }) =>
    cta?.href && cta.href !== SELF ? cta.href : "#tool";

  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main">
        <HeroTool title={content.h1} intro={content.heroText}>
          <KarmicTailTool strings={t} />
        </HeroTool>
        {contentSections.map((section) => {
          // The long-lead reading finding: a body of more than one paragraph
          // keeps its first paragraph as the section lead and the rest follow
          // as plain paragraphs in the section body, so the block stays
          // scannable with every fact kept.
          const paragraphs = (section.body ?? "").split(/\n{2,}/);
          return (
            <Section key={section.id} id={section.id} title={section.title} lead={paragraphs[0]}>
              {paragraphs.length > 1 ? paragraphs.slice(1).join("\n\n") : null}
              {section.steps?.length ? (
                <Points items={section.steps.map((s) => ({ title: s.title, text: s.body }))} ordered />
              ) : null}
              {section.items?.length ? (
                <Points items={section.items.map((s) => ({ title: s.title, text: s.body }))} />
              ) : null}
              {section.table ? <SectionTable table={section.table} /> : null}
            </Section>
          );
        })}
        {faqSection ? (
          <Section id="faq" title={faqSection.title} lead={faqParagraphs[0]}>
            {faqParagraphs.length > 1 ? faqParagraphs.slice(1).join("\n\n") : null}
            {content.faq?.length ? <Faq items={content.faq} /> : null}
            <p className="ss-legal-back">
              Want to check the arithmetic behind every number?{" "}
              <a href="/methodology/">Arcana calculation methods</a> works the whole sum by hand.
            </p>
          </Section>
        ) : content.faq?.length ? (
          <Faq items={content.faq} />
        ) : null}
        {closing ? (
          <Closing
            id={closing.id}
            title={closing.title}
            line={closing.body}
            action={
              <>
                <a className="ss-primary primary" href={primary ? hrefFor(primary) : "#tool"}>
                  {primary?.label ?? t.tailReady}
                </a>
                {secondary ? (
                  <a className="ss-quiet-link" href={hrefFor(secondary)}>
                    {secondary.label}
                  </a>
                ) : null}
              </>
            }
          />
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
