const MAX_LINE_LEN = 75;
const CRLF = "\r\n";
const REPLACEMENT_CHAR = "\uFFFD";
const OBJECT_URL_REVOKE_DELAY_MS = 60_000;
const textEncoder = new TextEncoder();
const pad2 = (n: number) => String(n).padStart(2, "0");

const toWellFormedText = (text: string) => {
  let out = "";

  for (let i = 0; i < text.length; i += 1) {
    const current = text.charCodeAt(i);

    if (current >= 0xd800 && current <= 0xdbff) {
      const next = text.charCodeAt(i + 1);

      if (next >= 0xdc00 && next <= 0xdfff) {
        out += text.slice(i, i + 2);
        i += 1;
      } else {
        out += REPLACEMENT_CHAR;
      }
    } else if (current >= 0xdc00 && current <= 0xdfff) {
      out += REPLACEMENT_CHAR;
    } else {
      out += text.charAt(i);
    }
  }

  return out;
};

/** Escape special chars per RFC 5545 */
const escapeICalText = (text = "") =>
  toWellFormedText(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n?|\n/g, "\\n");

/** Format a UTC Date to iCal “YYYYMMDDTHHMMSSZ” */
const formatICalDate = (d: Date) => {
  return (
    d.getUTCFullYear() +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate()) +
    "T" +
    pad2(d.getUTCHours()) +
    pad2(d.getUTCMinutes()) +
    pad2(d.getUTCSeconds()) +
    "Z"
  );
};

/** Fold content lines at 75 UTF-8 octets, including continuation whitespace. */
const foldLine = (line: string) => {
  if (textEncoder.encode(line).length <= MAX_LINE_LEN) return line;

  const pieces: string[] = [];
  let chunk = "";
  let chunkOctets = 0;
  let contentLimit = MAX_LINE_LEN;

  for (const char of line) {
    const charOctets = textEncoder.encode(char).length;

    if (chunkOctets + charOctets > contentLimit) {
      pieces.push(pieces.length === 0 ? chunk : ` ${chunk}`);
      chunk = char;
      chunkOctets = charOctets;
      contentLimit = MAX_LINE_LEN - 1;
    } else {
      chunk += char;
      chunkOctets += charOctets;
    }
  }

  if (chunk) {
    pieces.push(pieces.length === 0 ? chunk : " " + chunk);
  }

  return pieces.join(CRLF);
};

type CalendarEvent = {
  uid: string;
  product: string;
  start: Date;
  end: Date;
  title: string;
  url: string;
  location?: string | null;
  description?: string;
};

export function serializeICalEvent(event: CalendarEvent): string {
  return [
    "BEGIN:VCALENDAR",
    "METHOD:PUBLISH",
    "VERSION:2.0",
    `PRODID:-//hackertracker//${event.product} Calendar 1.0//EN`,
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    "SEQUENCE:0",
    `DTSTAMP:${formatICalDate(new Date())}`,
    `DTSTART:${formatICalDate(event.start)}`,
    `DTEND:${formatICalDate(event.end)}`,
    "STATUS:CONFIRMED",
    "CATEGORIES:CONFERENCE",
    `SUMMARY:${escapeICalText(event.title)}`,
    `URL:${event.url}`,
    `LOCATION:${escapeICalText(event.location ?? "")}`,
    `DESCRIPTION:${escapeICalText(event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(foldLine)
    .join(CRLF);
}

const createICalBlob = (ics: string) =>
  new Blob([ics], {
    type: "text/calendar;charset=utf-8",
  });

/** Open an iCalendar file from a direct user action. */
export const openICal = (ics: string, filename: string) => {
  const blob = createICalBlob(ics);
  const objectUrl = URL.createObjectURL(blob);
  let anchor: HTMLAnchorElement | undefined;

  try {
    anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor?.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_REVOKE_DELAY_MS);
  }
};
