## Dokumentation für Entwicklung und KI-Agenten

Der kanonische Einstieg für coding agents (Claude, DeepSeek, Codex, Cursor usw.) ist
[`AGENTS.md`](AGENTS.md); [`CLAUDE.md`](CLAUDE.md) ist der kurze Claude-Code-Einstieg. Die
interne Dokumentation liegt in [`docs/INDEX.md`](docs/INDEX.md) und umfasst:

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) – Systemaufbau, Routen, Datenflüsse, PDF/SEO
- [`docs/DATA-MODEL.md`](docs/DATA-MODEL.md) – Rechnungsmodell, XML-Profile, Steuerlogik, Validierung, Importregeln
- [`docs/TOOLS.md`](docs/TOOLS.md) – alle 30 Tools mit Route/Komponente und Anleitung für neue Tools
- [`docs/TESTING.md`](docs/TESTING.md) – Tests, Browser-QA und externe Referenzvalidierung
- [`docs/SECURITY.md`](docs/SECURITY.md) – Vertrauensgrenzen, Uploads, CSP, VIES-Proxy
- [`docs/OPERATIONS.md`](docs/OPERATIONS.md) – Umgebung, Rechtstexte, Betrieb und Content-Pflege
- [`docs/BUGS.md`](docs/BUGS.md) – Launch-Blocker, bekannte Grenzen und behobene Fehler
- [`docs/FEATURES.md`](docs/FEATURES.md) – Feature-Tracker und Roadmap

Die interne Technikdokumentation ist auf Englisch und nicht Teil der öffentlichen Website;
die sichtbare Website bleibt durchgehend deutsch. Wenn sich Verhalten, Tool-Anzahl, Rechtslage oder Betrieb ändert, müssen die
zugehörigen Dokumente im selben Änderungssatz aktualisiert werden.

## Lizenz und Drittanbieter

Der Anwendungscode ist projektintern. Schriften (Inter, Manrope) stehen unter der SIL Open Font License. Die eingesetzten npm-Pakete unterliegen ihren jeweiligen Lizenzen; Details sind den Paket-Metadaten zu entnehmen.
