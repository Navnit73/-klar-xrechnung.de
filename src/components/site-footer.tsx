import Link from "next/link";
import { Logo } from "./logo";
import { Icon } from "./icon";
import { TOOL_CATEGORIES } from "@/lib/tool-categories";
import { getToolsByCategory } from "@/lib/tools";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo linked={false} />
            <p className="footer-brand-text">
              Kostenlose Werkzeuge für XRechnung, ZUGFeRD, Umsatzsteuer und
              Rechnungsprüfung. Entwickelt für Unternehmen, Selbstständige und
              Buchhaltungsteams in Deutschland.
            </p>
            <p className="footer-legal-note">{SITE.legalNotice}</p>
          </div>
          <div className="footer-columns">
            {TOOL_CATEGORIES.map((category) => (
              <div className="footer-col" key={category.id}>
                <h3>
                  <Link href={`/tools#${category.id}`}>{category.name}</Link>
                </h3>
                <ul>
                  {getToolsByCategory(category.id).map((tool) => (
                    <li key={tool.slug}>
                      <Link href={`/${tool.slug}`}>{tool.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="footer-sources">
          <span>Offizielle Quellen:</span>
          <a
            href="https://xeinkauf.de/xrechnung/versionen-und-bundles/"
            target="_blank"
            rel="noopener noreferrer"
          >
            KoSIT · XRechnung-Versionen <Icon name="ExternalLink" size={11} />
          </a>
          <a
            href="https://www.bundesfinanzministerium.de/Web/DE/Themen/Steuern/Steuerarten/Umsatzsteuer/Umsatzsteuer.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            BMF · Umsatzsteuer <Icon name="ExternalLink" size={11} />
          </a>
          <a
            href="https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820"
            target="_blank"
            rel="noopener noreferrer"
          >
            Deutsche Bundesbank · Basiszinssatz <Icon name="ExternalLink" size={11} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>
            © {SITE.copyrightYear} {SITE.name}. Stand der Tools: {SITE.lastUpdated}.
          </span>
          <div className="footer-bottom-links">
            <Link href="/ueber-uns">Über uns</Link>
            <Link href="/ratgeber">Ratgeber</Link>
            <Link href="/impressum">Impressum</Link>
            <Link href="/datenschutz">Datenschutz</Link>
            <Link href="/nutzungsbedingungen">Nutzungsbedingungen</Link>
            <Link href="/tools">Alle Tools</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
