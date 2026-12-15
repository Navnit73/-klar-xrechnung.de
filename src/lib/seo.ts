import type { Metadata } from "next";
import { SITE, absoluteUrl } from "./site";
import type { ToolDefinition } from "./tool-types";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  robots?: Metadata["robots"];
  /** Social preview image path; defaults to the shared site image. */
  image?: string;
}): Metadata {
  const url = absoluteUrl(input.path);
  const image = absoluteUrl(input.image ?? "/og-image.png");
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      type: input.type ?? "website",
      locale: SITE.locale,
      url,
      siteName: SITE.name,
      title: input.title,
      description: input.description,
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
    robots: input.robots,
  };
}

export function softwareApplicationSchema(tool: ToolDefinition) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${tool.name} – KlarRechnung`,
    url: absoluteUrl(`/${tool.slug}`),
    description: tool.description,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "E-Rechnung und Rechnungsprüfung",
    operatingSystem: "Web",
    browserRequirements: "Erfordert JavaScript in einem aktuellen Browser.",
    inLanguage: "de-DE",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    featureList: tool.featureList,
    provider: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };
}

export function faqPageSchema(tool: ToolDefinition) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: absoluteUrl("/brand/logo-mark-512.png"),
    description: SITE.description,
    email: SITE.contactEmail,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "de-DE",
    publisher: { "@type": "Organization", name: SITE.name },
  };
}


export function articleSchema(input: {
  headline: string;
  description: string;
  path: string;
  image: string;
  dateModified: string;
  citations: string[];
}) {
  const publisher = { "@type": "Organization", name: SITE.name, url: SITE.url };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    image: absoluteUrl(input.image),
    inLanguage: "de-DE",
    dateModified: input.dateModified,
    author: publisher,
    publisher,
    citation: input.citations,
  };
}
