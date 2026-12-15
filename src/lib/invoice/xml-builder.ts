export function escapeXml(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function xmlAttributes(attributes: Record<string, string | number | null | undefined>): string {
  return Object.entries(attributes)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => ` ${key}="${escapeXml(value)}"`)
    .join("");
}

export class XmlBuilder {
  private lines: string[] = [];
  private depth = 0;
  private readonly indent: string;

  constructor(options: { declaration?: boolean; indent?: string; declarationStandalone?: boolean } = {}) {
    this.indent = options.indent ?? "  ";
    if (options.declaration) {
      this.lines.push(
        options.declarationStandalone
          ? '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          : '<?xml version="1.0" encoding="UTF-8"?>',
      );
    }
  }

  open(name: string, attributes: Record<string, string | number | null | undefined> = {}): this {
    this.lines.push(`${this.pad()}<${name}${xmlAttributes(attributes)}>`);
    this.depth += 1;
    return this;
  }

  close(name: string): this {
    this.depth = Math.max(0, this.depth - 1);
    this.lines.push(`${this.pad()}</${name}>`);
    return this;
  }

  leaf(
    name: string,
    value: string | number | null | undefined,
    attributes: Record<string, string | number | null | undefined> = {},
  ): this {
    this.lines.push(
      `${this.pad()}<${name}${xmlAttributes(attributes)}>${escapeXml(value ?? "")}</${name}>`,
    );
    return this;
  }

  raw(value: string): this {
    this.lines.push(value);
    return this;
  }

  toString(): string {
    return this.lines.join("\n") + "\n";
  }

  private pad(): string {
    return this.indent.repeat(this.depth);
  }
}
