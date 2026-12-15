import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { ToolsExplorer } from "@/components/tools-explorer";
import { Icon } from "@/components/icon";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SITE, absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";
import { TOOL_CATEGORIES } from "@/lib/tool-categories";

export const metadata: Metadata = pageMetadata({
  title: "Alle E-Rechnung-Tools im Überblick",
  description:
    "30 kostenlose Werkzeuge für XRechnung, ZUGFeRD, Rechnungserstellung, Umsatzsteuer und Compliance. Suchen, filtern und direkt im Browser nutzen.",
  path: "/tools",
});

export default function ToolsPage() {
  const cards = TOOLS.map((tool) => ({
    slug: tool.slug,
    name: tool.name,
    icon: tool.icon,
    description: tool.description,
    badge: tool.badge,
    category: tool.category,
  }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Alle E-Rechnung-Tools",
          url: absoluteUrl("/tools"),
          description:
            "Übersicht aller kostenlosen XRechnung-, ZUGFeRD- und Rechnungstools von KlarRechnung.",
          isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: TOOLS.length,
            itemListElement: TOOLS.map((tool, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: tool.name,
              url: absoluteUrl(`/${tool.slug}`),
            })),
          },
        }}
      />
      <main id="main">
        <section className="tool-hero">
          <div className="container tool-hero-inner">
            <Breadcrumbs items={[{ name: "Start", path: "/" }, { name: "Alle Tools", path: "/tools" }]} />
            <div className="category-label">
              <Icon name="FileStack" size={14} /> Tool-Register
            </div>
            <h1 className="tool-h1">Alle E-Rechnung-Tools</h1>
            <p className="tool-lead">
              Von der XRechnung-Erstellung über die ZUGFeRD-Prüfung bis zu
              Umsatzsteuer- und Compliance-Rechnern: Wählen Sie Ihr Werkzeug und
              arbeiten Sie direkt im Browser – ohne Konto und ohne Upload.
            </p>
            <div className="trust-row">
              <span className="trust-item">
                <strong>{TOOLS.length}</strong> Werkzeuge
              </span>
              <span className="trust-item">
                <strong>0 €</strong> dauerhaft
              </span>
              <span className="trust-item">
                <strong>0</strong> Uploads
              </span>
              <span className="trust-item">Stand {SITE.lastUpdated}</span>
            </div>
          </div>
        </section>
        <section className="tool-workspace">
          <div className="container">
            <ToolsExplorer tools={cards} categories={TOOL_CATEGORIES} />
          </div>
        </section>
      </main>
    </>
  );
}
