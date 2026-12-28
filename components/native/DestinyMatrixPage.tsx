// The destiny matrix calculator page: the tool is the first screen (HeroTool:
// h1, tool, intro under it), then the approved sections in content order, the
// FAQ, and the closing action back toward the tool / the next step.
import { Closing, Faq, HeroTool, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { DestinyMatrixTool } from "@/components/native/DestinyMatrixTool";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "@/components/native/registry";
import { SectionTable } from "@/components/native/SectionTable";
import type { PageTable } from "@/lib/content";

const SELF = "/destiny-matrix-calculator/";

// A landing point under "What the chart shows": the chart's main lines, each
// as the section's own points describe them, so a scanning visitor sees the
// structure before reading it.
const CHART_TABLE: PageTable = {
  caption: "The chart's main lines at a glance",
  columns: ["Line", "What it reads"],
  rows: [
    { cells: ["Four corners", "The day, month and year values reduced, plus their sum — the anchors"] },
    { cells: ["Talent line", "Three numbers: natural abilities and first impressions"] },
    { cells: ["Love line", "From the bottom corner's ray to the bridge: partnership"] },
    { cells: ["Money line", "From the bridge to the year corner: work and income"] },
    { cells: ["Karmic tail", "Three numbers at the bottom edge: the recurring pattern"] },
  ],
};

export default function DestinyMatrixPage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  const sections = content.sections ?? [];
  const withBody = sections.filter((s) => (s.steps?.length ?? 0) > 0 || (s.items?.length ?? 0) > 0);
  const closings = sections.filter(
    (s) => (s.steps?.length ?? 0) === 0 && (s.items?.length ?? 0) === 0 && s.id !== "faq",
  );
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
          <DestinyMatrixTool strings={t} />
        </HeroTool>
        {withBody.map((section) => (
          <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
            {section.steps?.length ? (
              <Points items={section.steps.map((s) => ({ title: s.title, text: s.body }))} ordered />
            ) : (
              <Points items={(section.items ?? []).map((s) => ({ title: s.title, text: s.body }))} />
            )}
            {section.id === "chart-guide" ? <SectionTable table={CHART_TABLE} /> : null}
          </Section>
        ))}
        {content.faq?.length ? (
          <Section id="faq" title="Frequently asked questions">
            <Faq items={content.faq} />
            {/* The back-link lives inside the FAQ section so every pair of
                same-level sections stays one spacing token apart. */}
            <p className="ss-legal-back">
              Want to check the arithmetic behind every number?{" "}
              <a href="/methodology/">Arcana calculation methods</a> works the whole sum by hand, and{" "}
              <a href="/how-to-calculate-your-destiny-matrix/">how to calculate your destiny matrix</a>{" "}
              walks one birth date line by line.
            </p>
          </Section>
        ) : null}
        {closings.map((section) => (
          <Closing
            key={section.id}
            id={section.id}
            title={section.title}
            line={section.body}
            action={
              <>
                <a className="ss-primary primary" href={primary ? hrefFor(primary) : "#tool"}>
                  {primary?.label ?? t.matrixReady}
                </a>
                {secondary ? (
                  <a className="ss-quiet-link" href={hrefFor(secondary)}>
                    {secondary.label}
                  </a>
                ) : null}
              </>
            }
          />
        ))}
        <p className="ss-legal-updated ss-home-updated">
          Last updated: <time dateTime="2026-12-24">24 December 2026</time>
        </p>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
