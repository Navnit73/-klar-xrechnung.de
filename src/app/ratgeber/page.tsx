import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { GUIDES } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";
import { SITE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Ratgeber E-Rechnung, XRechnung & ZUGFeRD",
  description:
    "Verständliche Ratgeber zur E-Rechnungspflicht, zu XRechnung und ZUGFeRD, Pflichtangaben, Leitweg-ID und Kleinunternehmern – mit Rechtsgrundlagen.",
  path: "/ratgeber",
});

export default function RatgeberPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Ratgeber E-Rechnung",
          url: absoluteUrl("/ratgeber"),
          isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: GUIDES.length,
            itemListElement: GUIDES.map((guide, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: guide.h1,
              url: absoluteUrl(`/ratgeber/${guide.slug}`),
            })),
          },
        }}
      />
      <main id="main">
        <section className="tool-hero">
          <div className="container tool-hero-inner">
            <Breadcrumbs items={[{ name: "Start", path: "/" }, { name: "Ratgeber", path: "/ratgeber" }]} />
            <div className="category-label">
              <Icon name="BookOpen" size={14} /> Ratgeber
            </div>
            <h1 className="tool-h1">Ratgeber zur E-Rechnung</h1>
            <p className="tool-lead">
              Fristen, Formate und Pflichtangaben verständlich erklärt – jeweils mit den
              gesetzlichen Grundlagen und den passenden Werkzeugen.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="tool-grid">
              {GUIDES.map((guide) => (
                <Link
                  className="tool-card"
                  data-category="compliance"
                  key={guide.slug}
                  href={`/ratgeber/${guide.slug}`}
                >
                  <div className="tool-card-top">
                    <span className="tool-icon">
                      <Icon name="BookOpen" size={20} />
                    </span>
                  </div>
                  <h2 className="tool-card-title">{guide.h1}</h2>
                  <p className="tool-card-desc">{guide.description}</p>
                  <div className="tool-card-foot">
                    <span>Ratgeber</span>
                    <Icon name="ArrowRight" size={16} className="tool-card-arrow" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
