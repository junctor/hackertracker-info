import { serializeICalEvent } from "./ical";
import { contentPath } from "./routes";

type CalendarContent = {
  description?: string;
  id: number;
  title: string;
};

type CalendarSession = {
  begin: string;
  end: string;
  id: number;
};

/** Generate a full iCal string for a session */
export const generateICal = (
  conferenceSlug: string,
  content: CalendarContent,
  session: CalendarSession,
  locationName?: string,
): string => {
  const start = new Date(session.begin);
  const end = new Date(session.end);

  if (Number.isNaN(start.getTime())) {
    throw new RangeError("Calendar session start date is invalid.");
  }
  if (Number.isNaN(end.getTime())) {
    throw new RangeError("Calendar session end date is invalid.");
  }
  if (end.getTime() < start.getTime()) {
    throw new RangeError("Calendar session end date cannot be earlier than its start date.");
  }

  return serializeICalEvent({
    uid: `defcon-${content.id}-${session.id}@info.defcon.org`,
    product: conferenceSlug,
    start,
    end,
    title: content.title,
    url: `https://info.defcon.org${contentPath(conferenceSlug, content.id)}`,
    location: locationName,
    description: content.description,
  });
};
