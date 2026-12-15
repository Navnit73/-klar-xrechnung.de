const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidISODate(value: string | null | undefined): boolean {
  if (!value || !ISO_DATE.test(value)) return false;
  const [, y, m, d] = value.match(ISO_DATE)!;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return (
    date.getUTCFullYear() === Number(y) &&
    date.getUTCMonth() === Number(m) - 1 &&
    date.getUTCDate() === Number(d)
  );
}

export function dateToGerman(iso: string | null | undefined): string {
  if (!iso || !isValidISODate(iso)) return "–";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function dateToLongGerman(iso: string | null | undefined): string {
  if (!iso || !isValidISODate(iso)) return "–";
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function dateToCII(iso: string | null | undefined): string {
  if (!iso || !isValidISODate(iso)) return "";
  return iso.replace(/-/g, "");
}

export function ciiToDate(value: string | null | undefined): string {
  if (!value) return "";
  const raw = value.trim();
  if (/^\d{8}$/.test(raw)) {
    return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
  }
  if (isValidISODate(raw)) return raw;
  return "";
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function fromUTC(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
}

export function toUTCDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDaysISO(iso: string, days: number): string {
  if (!isValidISODate(iso)) return "";
  const date = toUTCDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return fromUTC(date);
}

export function addMonthsISO(iso: string, months: number): string {
  if (!isValidISODate(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const targetMonthIndex = m - 1 + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  return `${targetYear}-${pad(normalizedMonth + 1)}-${pad(Math.min(d, lastDay))}`;
}

export function addYearsISO(iso: string, years: number): string {
  if (!isValidISODate(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const targetYear = y + years;
  const lastDay = new Date(Date.UTC(targetYear, m, 0)).getUTCDate();
  return `${targetYear}-${pad(m)}-${pad(Math.min(d, lastDay))}`;
}

export function diffDaysISO(fromIso: string, toIso: string): number {
  if (!isValidISODate(fromIso) || !isValidISODate(toIso)) return 0;
  return Math.round(
    (toUTCDate(toIso).getTime() - toUTCDate(fromIso).getTime()) / 86_400_000,
  );
}

/** Today's date in Germany, independent of the browser time zone. */
export function todayISO(): string {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return parts;
}

export function isoYear(iso: string): number {
  return Number(iso.slice(0, 4));
}

/** The retention period for a calendar-year record ends after the given number of years. */
export function retentionDeletionDate(year: number, years: number): string {
  return `${year + years + 1}-01-01`;
}

export function formatDateRange(fromIso: string, toIso: string): string {
  return `${dateToGerman(fromIso)} – ${dateToGerman(toIso)}`;
}

export function monthNameDE(month: number): string {
  return new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, month - 1, 1)),
  );
}

/** Convert a JS Date to the German date format without time zone surprises. */
export function formatDateFromDate(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(date);
}

export function parseGermanDate(value: string): string {
  const match = value.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!match) return "";
  const iso = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  return isValidISODate(iso) ? iso : "";
}
