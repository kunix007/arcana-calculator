// The site's shared chrome: header and footer, composed from the layout kit's
// Header/Footer (which mount the platform's SiteEvents on every page) and
// dressed in this site's own look (app/globals.css). Every page renders
// <SiteHeader /> and <SiteFooter />, so every top-level page stays reachable:
// the header carries the nav (config.nav, aria-current on the live page), the
// footer carries config.footerGroups (Contact, Privacy, Terms, Cookies).
import { Brand, Footer, Header } from "@/components/Layout";
import { siteConfig, normalizeRoutePath } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

const t = uiStringsFor();

export function SiteHeader({ current = "/" }: { current?: string }) {
  const currentPath = normalizeRoutePath(current);
  const links = (siteConfig.nav ?? []).map((item) => (
    <a
      key={item.href}
      href={item.href}
      aria-current={normalizeRoutePath(item.href) === currentPath ? "page" : undefined}
    >
      {item.label}
    </a>
  ));
  return (
    <>
      <a className="ss-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={siteConfig.brandName || "Arcana Calculator"}
            logo={siteConfig.brandLogo || "/brand/logo.svg"}
            href="/"
          />
        }
        links={links}
        menuLabel={t.menu}
      />
    </>
  );
}

export function SiteFooter() {
  const groups = siteConfig.footerGroups ?? [];
  return (
    <Footer smallprint={siteConfig.footerNote ?? ""}>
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
