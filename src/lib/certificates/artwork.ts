/** Layout helpers for the certificate, drawn on an A4 landscape page measured in millimetres. */

export const PAGE = { width: 297, height: 210 };

export const CERT_COLOURS = {
  ivory: "#FBF7EF",
  plum: "#0E5A4A",
  gold: "#C4A574",
  sage: "#8FA088",
  blush: "#D9B8AE",
  muted: "#6E6159",
};

/** Splits text into lines of at most `max` characters, breaking only between words. */
export function wrapText(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (!line) line = word;
    else if (line.length + 1 + word.length <= max) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A long name gets a smaller size so it always fits inside the border. */
export function nameSize(name: string): number {
  const length = name.trim().length;
  if (length <= 22) return 19;
  if (length <= 32) return 15;
  return 12;
}

export const DISCLAIMER =
  "An educational certificate of completion from She Blooms Wealth. It is not a professional qualification, licence or accreditation, and it does not qualify the holder to give financial advice.";

/** "14 December 2026" from a stored date, read in UTC so it never shifts a day. */
export function formatIssued(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
