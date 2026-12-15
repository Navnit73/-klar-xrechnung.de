import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import { Icon } from "./icon";
import { JsonLd } from "./json-ld";
import type { ToolDefinition } from "@/lib/tool-types";
import { getCategory } from "@/lib/tool-categories";
import { getRelatedTools } from "@/lib/tools";
import { GUIDES } from "@/lib/guides";
import { SITE, absoluteUrl, formatGermanDate } from "@/lib/site";
import { SourcesCard } from "./sources-card";
import {
  breadcrumbSchema,
  faqPageSchema,
  softwareApplicationSchema,
} from "@/lib/seo";

export function ToolPage({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: ReactNode;
}) {
  const category = getCategory(tool.category);
  const related = getRelatedTools(tool);
  const guides = GUIDES.filter((guide) => guide.tools.includes(tool.slug));
  const breadcrumbItems = [
    { name: "Start", path: "/" },
    { name: "Alle Tools", path: "/tools" },
    { name: tool.name, path: `/${tool.slug}` },
  ];
  const structuredData = [
    softwareApplicationSchema(tool),
    faqPageSchema(tool),
    breadcrumbSchema(breadcrumbItems),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: tool.h1,
      url: absoluteUrl(`/${tool.slug}`),
      description: tool.description,
      inLanguage: "de-DE",
      dateModified: tool.updated,
      citation: tool.sources.map((source) => source.url),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <main id="main">
        <section className="tool-hero">
          <div className="container tool-hero-inner">
            <Breadcrumbs items={breadcrumbItems} />
            <Link className="category-label" href={`/tools#${category.id}`}>
              <Icon name={category.icon} size={14} /> {category.name}
            </Link>
            <h1 className="tool-h1">{tool.h1}</h1>
            <p className="tool-lead">{tool.lead}</p>
            <div className="trust-row">
              <span className="trust-item">
                <Icon name="Check" size={15} /> Kostenlos
              </span>
              <span className="trust-item">
                <Icon name="Check" size={15} /> Ohne Anmeldung
              </span>
              <span className="trust-item">
                <Icon name="Check" size={15} /> Datensparsam
              </span>
              <span className="trust-item">
                <Icon name="Check" size={15} /> Stand {formatGermanDate(tool.updated)}
              </span>
            </div>
          </div>
        </section>

        <section className="tool-workspace">
          <div className="container">{children}</div>
        </section>

        <section className="tool-content">
          <div className="container">
            <div className="prose-layout">
              <div className="prose-main">
                {tool.sections.map((section) => (
                  <div className="prose-block" key={section.title}>
                    <h2>{section.title}</h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 80)}>{paragraph}</p>
                    ))}
                    {section.bullets ? (
                      <ul>
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}

                <div className="prose-block">
                  <h2>So gehen Sie vor</h2>
                  <div className="prose-steps">
                    {tool.steps.map((step, index) => (
                      <div className="prose-step" key={step}>
                        <span className="prose-step-num">{index + 1}</span>
                        <p>{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="prose-block">
                  <h2>Häufige Fragen zu {tool.name}</h2>
                  <div className="faq-list">
                    {tool.faqs.map((faq) => (
                      <details className="faq-item" key={faq.question}>
                        <summary>{faq.question}</summary>
                        <div className="faq-answer">
                          <p>{faq.answer}</p>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="prose-side" aria-label="Weitere Informationen">
                <div className="side-card">
                  <h2>Passende Tools</h2>
                  <div className="side-links">
                    {related.map((entry) => (
                      <Link className="side-link" key={entry.slug} href={`/${entry.slug}`}>
                        <Icon name="ArrowRight" size={14} />
                        {entry.name}
                      </Link>
                    ))}
                  </div>
                </div>
                {guides.length > 0 ? (
                  <div className="side-card">
                    <h2>Ratgeber</h2>
                    <div className="side-links">
                      {guides.map((guide) => (
                        <Link className="side-link" key={guide.slug} href={`/ratgeber/${guide.slug}`}>
                          <Icon name="BookOpen" size={14} />
                          {guide.h1}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
                <SourcesCard sources={tool.sources} />
                <div className="side-card side-card-soft">
                  <h2>Hinweis</h2>
                  <p>
                    Die Werkzeuge unterstützen Sie bei der formalen Prüfung und
                    Rechnungserstellung. Sie ersetzen keine Steuer- oder
                    Rechtsberatung. Gesetze, Fristen und technische Vorgaben
                    können sich ändern.
                  </p>
                  <Link className="text-link" href="/nutzungsbedingungen">
                    Nutzungsbedingungen lesen
                  </Link>
                </div>
                <div className="side-card">
                  <h2>Alle Werkzeuge</h2>
                  <p>
                    XRechnung, ZUGFeRD, Umsatzsteuer, Compliance und mehr – an
                    einem Ort.
                  </p>
                  <Link className="text-link" href="/tools">
                    Tool-Register öffnen
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
