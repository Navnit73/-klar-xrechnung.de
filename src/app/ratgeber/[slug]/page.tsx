import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { SourcesCard } from "@/components/sources-card";
import { GUIDES, getGuide } from "@/lib/guides";
import { articleSchema, breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { formatGermanDate } from "@/lib/site";
import { getTool } from "@/lib/tools";
import type { ToolDefinition } from "@/lib/tool-types";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/ratgeber/${guide.slug}`,
    type: "article",
    image: `/og/${guide.slug}.png`,
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const path = `/ratgeber/${guide.slug}`;
  const tools = guide.tools
    .map((slug) => getTool(slug))
    .filter((tool): tool is ToolDefinition => Boolean(tool));
  const breadcrumbItems = [
    { name: "Start", path: "/" },
    { name: "Ratgeber", path: "/ratgeber" },
    { name: guide.h1, path },
  ];

  return (
    <>
      <JsonLd
        data={[
          articleSchema({
            headline: guide.h1,
            description: guide.description,
            path,
            image: `/og/${guide.slug}.png`,
            dateModified: guide.updated,
            citations: guide.sources.map((source) => source.url),
          }),
          breadcrumbSchema(breadcrumbItems),
        ]}
      />
      <main id="main">
        <section className="tool-hero">
          <div className="container tool-hero-inner">
            <Breadcrumbs items={breadcrumbItems} />
            <Link className="category-label" href="/ratgeber">
              <Icon name="BookOpen" size={14} /> Ratgeber
            </Link>
            <h1 className="tool-h1">{guide.h1}</h1>
            <p className="tool-lead">{guide.lead}</p>
            <div className="trust-row">
              <span className="trust-item">
                <Icon name="Check" size={15} /> Stand {formatGermanDate(guide.updated)}
              </span>
              <span className="trust-item">
                <Icon name="Check" size={15} /> Mit Rechtsgrundlagen
              </span>
            </div>
          </div>
        </section>

        <section className="tool-content">
          <div className="container">
            <div className="prose-layout">
              <article className="prose-main">
                {guide.sections.map((section) => (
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
                  <p>
                    Dieser Ratgeber dient der allgemeinen Information und ersetzt keine
                    Steuer- oder Rechtsberatung. Mehr über KlarRechnung erfahren Sie{" "}
                    <Link href="/ueber-uns">auf der Seite Über uns</Link>.
                  </p>
                </div>
              </article>

              <aside className="prose-side" aria-label="Weitere Informationen">
                <div className="side-card">
                  <h2>Passende Tools</h2>
                  <div className="side-links">
                    {tools.map((tool) => (
                      <Link className="side-link" key={tool.slug} href={`/${tool.slug}`}>
                        <Icon name="ArrowRight" size={14} />
                        {tool.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <SourcesCard sources={guide.sources} />
              </aside>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
