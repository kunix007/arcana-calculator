"use client";

// The site's shared chrome: header and footer. The header is a client
// component (it calls usePathname, so aria-current follows the live page
// without each page passing its path); the pages pass the approved config
// down as props — a client component never imports lib/site-config. Composed
// from the layout kit's Header/Footer (which mount the platform's SiteEvents
// on every page) and dressed in this site's own look (app/globals.css). The
// footer carries config.footerGroups, so Contact, Privacy, Terms and Cookies
// stay reachable from every page; the header strip carries config.nav and
// paints config.brandLogo when it is set.
import { usePathname } from "next/navigation";
import { Brand, Footer, Header } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import type { SiteConfig } from "@/lib/site-config";

/** "/contact/" and "/contact" are the same route; "/" is the root. */
function sameRoute(a: string, b: string): boolean {
  const trim = (p: string) => (p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p || "/");
  return trim(a) === trim(b);
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: SiteConfig;
  /** Optional override for static renders/tests; the live route is used when absent. */
  currentPath?: string;
}) {
  const t = uiStringsFor();
  const livePath = usePathname();
  const pathname = currentPath ?? livePath ?? "/";
  const links = (config.nav ?? []).map((item) => (
    <a
      key={item.href}
      href={item.href}
      aria-current={sameRoute(item.href, pathname) ? "page" : undefined}
    >
      {item.label}
    </a>
  ));
  const group = config.navGroups?.[0]
    ? {
        label: config.navGroups[0].label,
        links: config.navGroups[0].items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={sameRoute(item.href, pathname) ? "page" : undefined}
          >
            {item.label}
          </a>
        )),
      }
    : undefined;
  return (
    <>
      <a className="ss-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={config.brandName || "Arcana Calculator"}
            logo={
              config.brandLogo ? (
                <img className="brand-logo" src={config.brandLogo} alt="" width={32} height={32} />
              ) : undefined
            }
            href="/"
          />
        }
        links={links}
        group={group}
        menuLabel={t.menu}
      />
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const groups = config.footerGroups ?? [];
  return (
    <Footer smallprint={config.footerNote ?? ""}>
      {groups.map((group) => (
        <nav key={group.title} className="ss-footer-group" aria-label={group.title}>
          <h2 className="ss-footer-head">{group.title}</h2>
          <ul className="ss-footer-list">
            {group.links.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </Footer>
  );
}
