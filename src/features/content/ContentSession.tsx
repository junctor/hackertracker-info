import { MapPinIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { Link } from "react-router";

import type { ConferenceManifest } from "@/lib/conferences";
import type { DetailSessionView } from "@/lib/types/ht-types";

import SessionActions from "@/features/schedule/SessionActions";
import { generateICal } from "@/lib/calendar";
import { getAccentStyle } from "@/lib/color";
import { sessionTime, formatSessionTime } from "@/lib/dates";
import { toggleBookmark } from "@/lib/storage";

export type ContentSessionProps = {
  conference: ConferenceManifest;
  session: DetailSessionView;
  isBookmarked: boolean;
  accentColor?: string;
  calendarDescription?: string;
  calendarTitle?: string;
  href?: string;
  title?: string;
};

function ContentSessionCard({
  conference,
  session,
  isBookmarked,
  accentColor,
  calendarDescription,
  calendarTitle,
  href,
  title,
}: ContentSessionProps) {
  const begin = useMemo(() => new Date(session.begin), [session.begin]);
  const end = useMemo(() => new Date(session.end), [session.end]);
  const sameTime = session.end === session.begin;

  const timeLabel = sameTime
    ? sessionTime(begin, true, conference.timezone)
    : formatSessionTime(begin, end, conference.timezone);

  const accentStyle = getAccentStyle(accentColor);
  const titleLabel = title?.trim() || null;

  const sessionContent = (
    <div className="ui-item-main ui-item-copy-compact">
      {titleLabel ? (
        <p className="ui-card-title ui-accent-card-title-md ui-clamp-two">{titleLabel}</p>
      ) : null}
      <p className="ui-session-time-primary">{timeLabel}</p>
      {session.locationName ? (
        <div className="ui-card-meta ui-content-session-location">
          <MapPinIcon className="ui-icon-xs" aria-hidden="true" />
          <span className="ui-clip-text">{session.locationName}</span>
        </div>
      ) : null}
    </div>
  );

  return (
    <li
      style={accentStyle}
      className="ui-card ui-card-interactive ui-accent-card ui-content-session-card"
    >
      <span aria-hidden="true" className="ui-accent-rail" />
      <span aria-hidden="true" className="ui-accent-rail-overlay" />

      <div className="ui-content-session-row">
        {href ? (
          <Link to={href} className="ui-focus-ring ui-radius-inherit ui-item-main">
            {sessionContent}
          </Link>
        ) : (
          sessionContent
        )}

        <div className="ui-content-session-actions">
          <SessionActions
            title={calendarTitle ?? session.title}
            bookmarked={isBookmarked}
            onToggleBookmark={() => toggleBookmark(session.id)}
            calendarFileName={`DEF_CON_${session.contentId}-${session.id}.ics`}
            createCalendar={() =>
              generateICal(
                conference.slug,
                {
                  description: calendarDescription,
                  id: session.contentId,
                  title: calendarTitle ?? session.title,
                },
                session,
                session.locationName,
              )
            }
          />
        </div>
      </div>
    </li>
  );
}

export default ContentSessionCard;
