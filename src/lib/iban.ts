export const IBAN_LENGTHS: Record<string, number> = {
  AD: 24, AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18,
  EE: 20, ES: 24, FI: 18, FR: 27, GB: 22, GI: 23, GR: 27, HR: 21, HU: 28,
  IE: 22, IS: 26, IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27, MT: 31,
  NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27,
  VA: 22,
};

export function normalizeIban(value: string): string {
  return value.toUpperCase().replace(/[\s-]/g, "");
}

export function formatIban(value: string): string {
  return normalizeIban(value).replace(/(.{4})/g, "$1 ").trim();
}

function mod97(value: string): number {
  let remainder = 0;
  for (const char of value) {
    if (/[0-9]/.test(char)) {
      remainder = (remainder * 10 + Number(char)) % 97;
    } else {
      const replacement = String(char.charCodeAt(0) - 55);
      for (const digit of replacement) {
        remainder = (remainder * 10 + Number(digit)) % 97;
      }
    }
  }
  return remainder;
}

export interface IbanResult {
  valid: boolean;
  normalized: string;
  formatted: string;
  country: string | null;
  expectedLength: number | null;
  lengthOk: boolean;
  checksumOk: boolean;
  message: string;
}

export function validateIban(input: string): IbanResult {
  const normalized = normalizeIban(input);
  const country = normalized.slice(0, 2);
  const expectedLength = IBAN_LENGTHS[country] ?? null;
  const structureOk = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(normalized);
  const lengthOk = expectedLength === null ? structureOk : normalized.length === expectedLength;
  const checksumOk = structureOk && mod97(normalized.slice(4) + normalized.slice(0, 4)) === 1;

  let message: string;
  if (!normalized) {
    message = "Bitte eine IBAN eingeben.";
  } else if (!structureOk) {
    message = "Die IBAN besteht aus Ländercode, Prüfziffer und Kontonummer und enthält nur Buchstaben und Ziffern.";
  } else if (!lengthOk) {
    message = `Für ${country} ist eine Länge von ${expectedLength ?? "mindestens 15"} Zeichen erwartet; eingegeben wurden ${normalized.length}.`;
  } else if (!checksumOk) {
    message = "Die Prüfziffer ist ungültig. Bitte Schreibfehler und Zahlendreher prüfen.";
  } else {
    message = "Aufbau und Prüfziffer sind korrekt.";
  }

  return {
    valid: structureOk && lengthOk && checksumOk,
    normalized,
    formatted: formatIban(normalized),
    country: /^[A-Z]{2}$/.test(country) ? country : null,
    expectedLength,
    lengthOk,
    checksumOk,
    message,
  };
}

export function isValidIban(value: string): boolean {
  return validateIban(value).valid;
}
