// The compatibility calculator page: the tool is the first screen (HeroTool:
// h1, tool, intro under it), then the approved sections in content order with
// their tables, the FAQ, and the closing action back to the tool.
import { Closing, Faq, HeroTool, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { CompatibilityTool } from "@/components/native/CompatibilityTool";
import { uiStringsFor } from "@/lib/ui-strings";
import { SectionTable } from "@/components/native/SectionTable";
import type { NativeRouteProps } from "@/components/native/registry";
import type { PageTable } from "@/lib/content";

const SELF = "/destiny-matrix-compatibility/";

// A landing point under "How the pair chart is computed": the three stages the
// section's steps walk through, in one glance — not a repeat of the worked
// example's numbers, which have their own table below.
const COMPARE_TABLE: PageTable = {
  caption: "From two single charts to one shared chart",
  columns: ["Stage", "What you see"],
  rows: [
    { cells: ["Each date reduced", "Every core position an arcana, from the same reduction the single calculator runs"] },
    { cells: ["Core positions", "Three columns side by side: first date, second date, together"] },
    { cells: ["Shared lines", "A love line, a money line and a karmic tail on one combined set of corners"] },
  ],
};

export default function CompatibilityPage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  const sections = content.sections ?? [];
  const faqSection = sections.find((s) => s.id === "faq");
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
          <CompatibilityTool strings={t} />
        </HeroTool>
        {contentSections.map((section) => (
          <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
            {section.steps?.length ? (
              <Points items={section.steps.map((s) => ({ title: s.title, text: s.body }))} ordered />
            ) : null}
            {section.items?.length ? (
              <Points items={section.items.map((s) => ({ title: s.title, text: s.body }))} />
            ) : null}
            {section.table ? <SectionTable table={section.table} /> : section.id === "how-it-works" ? <SectionTable table={COMPARE_TABLE} /> : null}
          </Section>
        ))}
        {faqSection ? (
          <Section id="faq" title={faqSection.title} lead={faqSection.body}>
            {content.faq?.length ? <Faq items={content.faq} /> : null}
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
                  {primary?.label ?? t.compReady}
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
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
