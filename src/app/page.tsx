import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ToolCard } from "@/components/tool-card";
import { TOOL_CATEGORIES } from "@/lib/tool-categories";
import { TOOLS, getFeaturedTools, getToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const featured = getFeaturedTools();

  return (
    <main id="main">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="dot" />
              Stand Dezember 2026 · XRechnung 3.0.2 · ZUGFeRD 2.6
            </div>
            <h1 className="hero-title">E-Rechnung und XRechnung – ohne Umwege.</h1>
            <p className="hero-text">
              30 kostenlose Werkzeuge für XRechnung, ZUGFeRD, Umsatzsteuer und
              Rechnungsprüfung. Alles läuft direkt in Ihrem Browser – ohne
              Anmeldung und ohne Upload Ihrer Rechnungsdaten.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/xrechnung-generator">
                XRechnung erstellen
                <Icon name="ArrowRight" size={17} />
              </Link>
              <Link className="btn btn-on-dark btn-lg" href="/tools">
                Alle 30 Tools ansehen
              </Link>
            </div>
            <div className="hero-checks">
              <span className="hero-check">
                <Icon name="Check" size={15} /> Keine Anmeldung
              </span>
              <span className="hero-check">
                <Icon name="Check" size={15} /> Verarbeitung im Browser
              </span>
              <span className="hero-check">
                <Icon name="Check" size={15} /> Dauerhaft kostenlos
              </span>
            </div>
          </div>
          <div className="hero-panel" aria-label="Beispielhafte Vorschau eines Prüfberichts">
            <div className="mock-card">
              <div className="mock-card-top">
                <div>
                  <div className="mock-kicker">Beispielansicht</div>
                  <div className="mock-title">XRechnung-Prüfung</div>
                </div>
                <span className="mock-badge">
                  <Icon name="CheckCircle2" size={13} /> Bestanden
                </span>
              </div>
              <div className="mock-list">
                <div className="mock-row">
                  <span className="mock-row-label">
                    <Icon name="CheckCircle2" size={16} /> Profilkennung 3.0.2
                  </span>
                  <span className="mock-status">OK</span>
                </div>
                <div className="mock-row">
                  <span className="mock-row-label">
                    <Icon name="CheckCircle2" size={16} /> Pflichtfelder
                  </span>
                  <span className="mock-status">OK</span>
                </div>
                <div className="mock-row">
                  <span className="mock-row-label">
                    <Icon name="CheckCircle2" size={16} /> Summen &amp; Steuern
                  </span>
                  <span className="mock-status">OK</span>
                </div>
                <div className="mock-row">
                  <span className="mock-row-label">
                    <Icon name="CheckCircle2" size={16} /> Elektronische Adressen
                  </span>
                  <span className="mock-status">OK</span>
                </div>
              </div>
              <div className="mock-footer">
                <span>
                  <strong>61 Regeln</strong> bestanden
                </span>
                <span>UBL · XML</span>
              </div>
            </div>
            <div className="hero-float">
              <div className="hero-float-label">Ohne Upload</div>
              <div className="hero-float-value">0 Dateien verlassen das Gerät</div>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-band" aria-label="Warum KlarRechnung">
        <div className="container">
          <div className="feature-grid">
            <div className="feature">
              <span className="feature-icon">
                <Icon name="FileStack" size={19} />
              </span>
              <div>
                <h3>{TOOLS.length} Werkzeuge, ein Ort</h3>
                <p>Von der Erstellung bis zur Prüfung – ohne Tool-Wechsel.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <Icon name="FileCode2" size={19} />
              </span>
              <div>
                <h3>XRechnung 3.0.2 &amp; ZUGFeRD</h3>
                <p>Aktuelle Standards, verständlich umgesetzt.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <Icon name="LockKeyhole" size={19} />
              </span>
              <div>
                <h3>Lokal im Browser</h3>
                <p>Rechnungen bleiben auf Ihrem Gerät. Kein Upload.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <Icon name="BadgeEuro" size={19} />
              </span>
              <div>
                <h3>Kostenlos ohne Konto</h3>
                <p>Keine Registrierung, keine Abo-Falle.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head section-head-row">
            <div>
              <div className="eyebrow">Schnellstart</div>
              <h2 className="section-title">Meistgenutzte Tools</h2>
              <p className="section-lead">
                Direkt loslegen: Rechnungen erstellen, E-Rechnungen prüfen und
                verstehen oder Formate wechseln.
              </p>
            </div>
            <Link className="text-link-row" href="/tools">
              Alle Tools <Icon name="ArrowRight" size={15} />
            </Link>
          </div>
          <div className="tool-grid">
            {featured.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Tool-Register</div>
            <h2 className="section-title">Alle Tools nach Bereichen</h2>
            <p className="section-lead">
              Klare Werkzeuge für Rechnungsstellung, E-Rechnung, Berechnung und
              Compliance – ohne Informationsdschungel.
            </p>
          </div>
          <div className="register-grid">
            {TOOL_CATEGORIES.map((category) => (
              <div className="register-col" key={category.id}>
                <h3>
                  <Link href={`/tools#${category.id}`}>{category.name}</Link>
                </h3>
                <div className="register-list">
                  {getToolsByCategory(category.id).map((tool) => (
                    <Link key={tool.slug} className="register-link" href={`/${tool.slug}`}>
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">So funktioniert&apos;s</div>
            <h2 className="section-title">In drei Schritten zum Ergebnis</h2>
            <p className="section-lead">
              Kein Konto, keine Wartezeit, keine Datenweitergabe. Öffnen,
              eingeben, prüfen, fertig.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <span className="step-index">1</span>
              <h3>Tool öffnen</h3>
              <p>
                Wählen Sie das passende Werkzeug. Die Beispieldaten zeigen
                sofort, wie die Eingabe funktioniert.
              </p>
            </div>
            <div className="step">
              <span className="step-index">2</span>
              <h3>Daten eingeben oder Datei laden</h3>
              <p>
                Rechnungsdaten, XML oder PDF werden lokal im Browser verarbeitet
                und direkt geprüft.
              </p>
            </div>
            <div className="step">
              <span className="step-index">3</span>
              <h3>Ergebnis prüfen und exportieren</h3>
              <p>
                XML, PDF oder Prüfbericht herunterladen. Fehlende Angaben zeigt
                das Tool mit klarem Hinweis.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section timeline-section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Rechtsrahmen</div>
            <h2 className="section-title">E-Rechnungspflicht: die Fristen</h2>
            <p className="section-lead">
              Die Empfangspflicht gilt bereits. Beim Ausstellen führt der
              Gesetzgeber Unternehmen schrittweise an strukturierte
              E-Rechnungen heran.
            </p>
          </div>
          <div className="timeline">
            <div className="timeline-item">
              <span className="timeline-year">Seit 2025</span>
              <h3>Empfangen ist Pflicht</h3>
              <p>
                Unternehmen müssen E-Rechnungen im B2B-Bereich empfangen können.
                Beim Ausstellen gelten 2025 und 2026 noch Übergangsfristen.
              </p>
            </div>
            <div className="timeline-item">
              <span className="timeline-year">Ab 2027</span>
              <h3>Ausstellen für größere Unternehmen</h3>
              <p>
                Unternehmen mit mehr als 800.000 € Gesamtumsatz im Vorjahr
                müssen E-Rechnungen ausstellen. Für die übrigen gilt die
                Übergangsfrist fort.
              </p>
            </div>
            <div className="timeline-item">
              <span className="timeline-year">Ab 2028</span>
              <h3>E-Rechnung für alle</h3>
              <p>
                Die allgemeine E-Rechnungspflicht im inländischen B2B-Bereich
                greift. B2C-Rechnungen bleiben außen vor.
              </p>
            </div>
          </div>
          <p className="timeline-note">
            Stand Dezember 2026. Rechtslage und Übergangsfristen können sich
            ändern. Bitte prüfen Sie vor Investitionen die aktuelle Fassung von
            § 14 UStG und § 27 Abs. 38 UStG.
          </p>
          <div className="mt-24">
            <Link className="btn btn-primary" href="/e-rechnung-pflicht-check">
              Pflichtstatus für mein Unternehmen prüfen
              <Icon name="ArrowRight" size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <h2>Bereit für Ihre nächste Rechnung?</h2>
            <p>
              Erstellen Sie eine Rechnung als PDF oder direkt als XRechnung –
              kostenlos, ohne Konto und ohne Upload.
            </p>
          </div>
          <div className="cta-actions">
            <Link className="btn btn-primary btn-lg" href="/rechnung-erstellen">
              Rechnung erstellen
            </Link>
            <Link className="btn btn-secondary btn-lg" href="/xrechnung-validator">
              XRechnung prüfen
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
