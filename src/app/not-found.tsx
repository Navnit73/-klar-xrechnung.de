import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main">
      <div className="container error-page">
        <div className="eyebrow">Fehler 404</div>
        <h1>Diese Seite gibt es nicht.</h1>
        <p>
          Vielleicht wurde der Link geändert oder die Seite ist verschoben.
          Nutzen Sie das Tool-Register oder starten Sie mit einem der
          beliebtesten Werkzeuge.
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link className="btn btn-primary" href="/">
            Zur Startseite
          </Link>
          <Link className="btn btn-secondary" href="/tools">
            Alle Tools ansehen <Icon name="ArrowRight" size={15} />
          </Link>
        </div>
      </div>
    </main>
  );
}
