import { EU_COUNTRIES } from "./invoice/types";

export const VAT_COUNTRY_NAMES: Record<string, string> = {
  AT: "Österreich", BE: "Belgien", BG: "Bulgarien", HR: "Kroatien", CY: "Zypern",
  CZ: "Tschechien", DK: "Dänemark", EE: "Estland", FI: "Finnland", FR: "Frankreich",
  DE: "Deutschland", GR: "Griechenland", HU: "Ungarn", IE: "Irland", IT: "Italien",
  LV: "Lettland", LT: "Litauen", LU: "Luxemburg", MT: "Malta", NL: "Niederlande",
  PL: "Polen", PT: "Portugal", RO: "Rumänien", SK: "Slowakei", SI: "Slowenien",
  ES: "Spanien", SE: "Schweden", XI: "Nordirland",
};

const FORMATS: Record<string, RegExp> = {
  AT: /^U\d{8}$/,
  BE: /^[01]\d{9}$/,
  BG: /^\d{9,10}$/,
  HR: /^\d{11}$/,
  CY: /^\d{8}[A-Z]$/,
  CZ: /^\d{8,10}$/,
  DK: /^\d{8}$/,
  EE: /^\d{9}$/,
  FI: /^\d{8}$/,
  FR: /^[A-Z0-9]{2}\d{9}$/,
  DE: /^\d{9}$/,
  GR: /^\d{9}$/,
  HU: /^\d{8}$/,
  IE: /^\d{7}[A-W][A-IW]?$/,
  IT: /^\d{11}$/,
  LV: /^\d{11}$/,
  LT: /^\d{9}(\d{3})?$/,
  LU: /^\d{8}$/,
  MT: /^\d{8}$/,
  NL: /^\d{9}B\d{2}$/,
  PL: /^\d{10}$/,
  PT: /^\d{9}$/,
  RO: /^\d{2,10}$/,
  SK: /^\d{10}$/,
  SI: /^\d{8}$/,
  ES: /^[A-Z0-9]\d{7}[A-Z0-9]$/,
  SE: /^\d{12}$/,
  XI: /^\d{9}$/,
};

export function normalizeVatId(value: string): string {
  return value.toUpperCase().replace(/[\s.\-/]/g, "");
}

/** Prüfziffer der deutschen USt-IdNr. nach ISO 7064, MOD 11,10. */
export function germanVatCheckDigit(firstEightDigits: string): number {
  let product = 10;
  for (const char of firstEightDigits) {
    let sum = (Number(char) + product) % 10;
    if (sum === 0) sum = 10;
    product = (2 * sum) % 11;
  }
  let check = 11 - product;
  if (check === 10) check = 0;
  return check;
}

export interface VatIdFormatResult {
  normalized: string;
  country: string | null;
  countryName: string | null;
  expectedCountry: boolean;
  formatOk: boolean;
  checksum: "ok" | "failed" | "not-checked";
  message: string;
  example: string;
}

export function validateVatIdFormat(
  input: string,
  preferredCountry?: string,
): VatIdFormatResult {
  const normalized = normalizeVatId(input);
  const country = normalized.slice(0, 2);
  const countryName = VAT_COUNTRY_NAMES[country] ?? null;
  const expectedCountry = !preferredCountry || preferredCountry.toUpperCase() === country;
  const known = Boolean(countryName);
  const formatRegex = FORMATS[country];
  const body = normalized.slice(2);
  const formatOk =
    expectedCountry &&
    known &&
    normalized.length > 2 &&
    Boolean(formatRegex) &&
    formatRegex.test(body);

  let checksum: VatIdFormatResult["checksum"] = formatOk ? "not-checked" : "not-checked";
  let message = "";
  let example = "DE123456788";

  if (!normalized) {
    example = "DE123456788";
    return {
      normalized: normalized,
      country: null,
      countryName: null,
      expectedCountry: false,
      formatOk: false,
      checksum: "not-checked",
      message: "Bitte eine USt-IdNr. eingeben.",
      example,
    };
  }

  if (!/^[A-Z]{2}/.test(normalized)) {
    message = "Die USt-IdNr. muss mit dem zweistelligen Ländercode beginnen, z. B. DE.";
  } else if (!expectedCountry) {
    message = `Der Ländercode passt nicht zur Auswahl (${preferredCountry}).`;
  } else if (!known) {
    message = "Dieser Ländercode wird für die Formatprüfung nicht unterstützt. Für nicht-deutsche Nummern nutzen Sie bitte VIES.";
  } else if (!formatRegex) {
    message = "Für dieses Land ist keine Formatprüfung hinterlegt.";
  } else if (!formatRegex.test(body)) {
    message = `Das Format der USt-IdNr. aus ${countryName} ist nicht plausibel.`;
  } else {
    message = "Das Format ist plausibel.";
    if (country === "DE") {
      const expected = germanVatCheckDigit(body.slice(0, 8));
      checksum = expected === Number(body[8]) ? "ok" : "failed";
      message =
        checksum === "ok"
          ? "Format und deutsche Prüfziffer sind korrekt. Die steuerliche Gültigkeit bestätigt erst die VIES-/BZSt-Abfrage."
          : "Die Prüfziffer der deutschen USt-IdNr. ist falsch. Bitte Zahlendreher prüfen.";
    } else {
      message =
        "Das Format ist plausibel. Eine Prüfziffer wird für dieses Land in der Sofortprüfung nicht berechnet; die steuerliche Gültigkeit bestätigt erst VIES.";
    }
  }

  if (country && country !== "DE" && countryName) {
    const examples: Record<string, string> = {
      AT: "ATU12345678", FR: "FR12345678901", NL: "NL123456789B01",
      IT: "IT12345678901", ES: "ESA12345674", BE: "BE0123456789",
      PL: "PL1234567890", DK: "DK12345678", SE: "SE123456789012",
    };
    example = examples[country] ?? `${country}123456789`;
  }

  return {
    normalized,
    country,
    countryName,
    expectedCountry,
    formatOk,
    checksum,
    message,
    example,
  };
}

export function isEuCountry(code: string): boolean {
  return (EU_COUNTRIES as readonly string[]).includes(code.toUpperCase());
}
