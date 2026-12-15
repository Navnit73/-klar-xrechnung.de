import Link from "next/link";
import { Logo } from "./logo";
import { Icon } from "./icon";

const primaryLinks = [
  { href: "/tools", label: "Alle Tools" },
  { href: "/xrechnung-validator", label: "XRechnung" },
  { href: "/zugferd-validator", label: "ZUGFeRD" },
  { href: "/mehrwertsteuer-rechner", label: "Rechner" },
  { href: "/e-rechnung-pflicht-check", label: "E-Rechnung-Pflicht" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Hauptnavigation">
          {primaryLinks.map((link) => (
            <Link key={link.href} className="nav-link" href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="btn btn-primary btn-sm" href="/rechnung-erstellen">
            Rechnung erstellen
            <Icon name="ArrowRight" size={15} />
          </Link>
          <details className="mobile-menu">
            <summary aria-label="Menü öffnen">
              <Icon name="Menu" size={21} />
            </summary>
            <div className="mobile-menu-panel">
              <nav className="mobile-nav" aria-label="Mobile Navigation">
                {primaryLinks.map((link) => (
                  <Link key={link.href} className="mobile-nav-link" href={link.href}>
                    {link.label}
                  </Link>
                ))}
                <Link className="btn btn-primary mobile-nav-cta" href="/rechnung-erstellen">
                  Rechnung erstellen
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
