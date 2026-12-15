export function safeFileName(value: string, fallback = "rechnung"): string {
  const cleaned = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return cleaned || fallback;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadText(
  text: string,
  filename: string,
  mimeType = "text/plain;charset=utf-8",
): void {
  downloadBlob(new Blob([text], { type: mimeType }), filename);
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  mimeType = "application/octet-stream",
): void {
  const safe = new Uint8Array(bytes);
  downloadBlob(new Blob([safe], { type: mimeType }), filename);
}

export function printPage(): void {
  window.print();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy fallback.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function parseGermanNumber(value: string): number {
  const raw = value.trim().replace(/\s/g, "");
  if (!raw) return NaN;
  let normalised = raw;
  if (normalised.includes(",") && normalised.includes(".")) {
    normalised = normalised.replace(/\./g, "").replace(",", ".");
  } else {
    normalised = normalised.replace(",", ".");
  }
  const parsed = Number(normalised);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function readFileAsText(file: File, maxBytes = 8 * 1024 * 1024): Promise<string> {
  if (file.size > maxBytes) {
    return Promise.reject(
      new Error(
        `Die Datei ist zu groß (max. ${Math.round(maxBytes / 1024 / 1024)} MB). Bitte eine kleinere Datei verwenden.`,
      ),
    );
  }
  return file.text();
}

export function readFileAsBytes(file: File, maxBytes = 25 * 1024 * 1024): Promise<Uint8Array> {
  if (file.size > maxBytes) {
    return Promise.reject(
      new Error(
        `Die Datei ist zu groß (max. ${Math.round(maxBytes / 1024 / 1024)} MB).`,
      ),
    );
  }
  return file.arrayBuffer().then((buffer) => new Uint8Array(buffer));
}

export function fileKind(file: File): "xml" | "pdf" | "other" {
  const name = file.name.toLowerCase();
  if (file.type === "application/xml" || file.type === "text/xml" || name.endsWith(".xml")) return "xml";
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  return "other";
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round((bytes / 1024) * 10) / 10} KB`;
  return `${Math.round((bytes / 1024 / 1024) * 10) / 10} MB`;
}

export function isPdfBytes(bytes: Uint8Array): boolean {
  return bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}
