import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "./utils/site-config";

const canonical = new URL(SITE_URL);
const apexHost = canonical.hostname.replace(/^www\./, "");

/**
 * Returns the https://www. URL for http:// or apex requests to our own domain, else null.
 * Other hosts (localhost, *.workers.dev) are left alone.
 */
export function canonicalRedirect(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host !== apexHost && host !== canonical.hostname) return null;
  if (host === canonical.hostname && url.protocol === "https:" && !url.port) return null;
  return `${canonical.origin}${url.pathname}${url.search}`;
}

export function proxy(request: NextRequest) {
  const target = canonicalRedirect(new URL(request.url));
  return target ? NextResponse.redirect(target, 301) : NextResponse.next();
}
