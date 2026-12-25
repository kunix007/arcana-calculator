// The home page: the tool is the first screen (HeroTool: h1, tool, intro
// under it), then the approved sections in content order — how it works,
// the two methods, the FAQ, and the closing action back to #tool.
import { Closing, Faq, HeroTool, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";
import { BirthCardTool } from "@/components/native/BirthCardTool";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "@/components/native/registry";

// The strategy commits the home page to a visible freshness marker; the date
// is the route's lastModified in lib/site-config.json.
const updated = "2026-12-24";
const updatedLabel = "24 December 2026";

export default function HomePage({ content }: NativeRouteProps) {
  const t = uiStringsFor();
  const sections = content.sections ?? [];
  // Sections render in the content array's order; the plain closing section
  // (no steps, no items) is the page's one action back to the tool and sits
  // after the FAQ, as the approved composition orders them.
  const withBody = sections.filter((s) => (s.steps?.length ?? 0) > 0 || (s.items?.length ?? 0) > 0);
  const closings = sections.filter((s) => (s.steps?.length ?? 0) === 0 && (s.items?.length ?? 0) === 0);
  const ctaLabel = content.ctas?.[0]?.label ?? t.primaryReady;

  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main">
        <HeroTool title={content.h1} intro={content.heroText}>
          <BirthCardTool strings={t} />
        </HeroTool>
        {withBody.map((section) => (
          <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
            {section.steps?.length ? (
              <Points items={section.steps.map((s) => ({ title: s.title, text: s.body }))} ordered />
            ) : (
              <Points items={(section.items ?? []).map((s) => ({ title: s.title, text: s.body }))} />
            )}
          </Section>
        ))}
        {content.faq?.length ? <Faq items={content.faq} /> : null}
        {closings.map((section) => (
          <Closing
            key={section.id}
            id={section.id}
            title={section.title}
            line={section.body}
            action={
              <a className="ss-primary primary" href="#tool">
                {ctaLabel}
              </a>
            }
          />
        ))}
      </main>
      {/* The SEO strategy commits the home page to a visible freshness marker. */}
      {updated ? (
        <p className="ss-legal-updated ss-container ss-home-updated">
          Last updated: <time dateTime={updated}>{updatedLabel}</time>
        </p>
      ) : null}
      <SiteFooter config={siteConfig} />
    </>
  );
}
