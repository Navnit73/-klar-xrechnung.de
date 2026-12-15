import { NextResponse } from "next/server";
import { validateVatIdFormat } from "@/lib/ustid";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  if (buckets.size > 2_000) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }
  const current = buckets.get(ip);
  if (!current || current.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_REQUESTS) return false;
  current.count += 1;
  return true;
}

function ipFrom(request: Request): string {
  // Set by Cloudflare and not client-controlled; the first X-Forwarded-For entry can be spoofed.
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unbekannt";
  return request.headers.get("x-real-ip") || "unbekannt";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }
  const vatId =
    typeof body === "object" && body !== null && "vatId" in body
      ? String((body as { vatId?: unknown }).vatId ?? "")
      : "";
  const format = validateVatIdFormat(vatId);
  if (!format.formatOk || format.checksum === "failed") {
    return NextResponse.json(
      {
        error:
          format.checksum === "failed"
            ? "Die Prüfziffer der deutschen USt-IdNr. ist ungültig. Bitte zuerst korrigieren."
            : format.message,
      },
      { status: 400 },
    );
  }
  if (!format.country) {
    return NextResponse.json({ error: "Ländercode fehlt." }, { status: 400 });
  }
  if (!rateLimit(ipFrom(request))) {
    return NextResponse.json(
      { error: "Zu viele Abfragen. Bitte in einer Minute erneut versuchen." },
      { status: 429 },
    );
  }

  const number = format.normalized.slice(2);
  const url = `https://ec.europa.eu/taxation_customs/vies/rest-api/ms/${encodeURIComponent(
    format.country,
  )}/vat/${encodeURIComponent(number)}`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "KlarRechnung/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: "VIES hat die Anfrage nicht beantwortet. Bitte später erneut versuchen." },
        { status: 502 },
      );
    }
    const data = (await response.json()) as {
      isValid?: boolean;
      name?: string;
      address?: string;
      requestDate?: string;
      userError?: string;
      originalVatNumber?: string;
      vatNumber?: string;
    };
    return NextResponse.json(
      {
        vies: {
          valid: data.isValid === true,
          name: data.name && data.name !== "---" ? data.name : null,
          address: data.address && data.address !== "---" ? data.address : null,
          requestDate: data.requestDate ?? null,
          userError: data.userError ?? null,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "VIES ist derzeit nicht erreichbar. Die Formatprüfung bleibt gültig; die Registrierung konnte nicht bestätigt werden.",
      },
      { status: 502 },
    );
  }
}
