import React from "react";
import { Link } from "react-router";

import SessionActions from "@/features/schedule/SessionActions";
import { generateICal } from "@/lib/calendar";
import { getAccentStyle } from "@/lib/color";
import { ConferenceManifest } from "@/lib/conferences";
import { contentPath } from "@/lib/routes";
import { toggleBookmark } from "@/lib/storage";

import type { ScheduleSessionViewModel } from "./ScheduleSessions";

import { isScheduleSessionLive, isScheduleSessionStartingSoon } from "./scheduleTime";

type Props = {
  conf: ConferenceManifest;
  session: ScheduleSessionViewModel;
  isBookmarked: boolean;
  nowSeconds: number;
  isHighlighted?: boolean;
};

const ScheduleSessionItem = React.memo(function ScheduleSessionItem({
  conf,
  session,
  isBookmarked,
  nowSeconds,
  isHighlighted = false,
}: Props) {
  const href = contentPath(conf, session.contentId);
  const accentStyle = getAccentStyle(session.color);

  const isLive = isScheduleSessionLive(session, nowSeconds);
  const isNext = isScheduleSessionStartingSoon(session, nowSeconds);
  const visibleTags = session.tags;
  const hiddenTagCount = session.tagCount - visibleTags.length;

  return (
    <article
      data-schedule-session-id={session.id}
      style={accentStyle}
      className={`ui-card ui-card-interactive ui-accent-card ui-schedule-session-card${isHighlighted ? " ui-schedule-session-jump-highlight" : ""}`}
    >
      <span aria-hidden="true" className="ui-accent-rail" />
      <span aria-hidden="true" className="ui-accent-rail-overlay" />

      <div className="ui-accent-card-row">
        <Link to={href} className="ui-focus-ring ui-radius-inherit ui-item-main">
          <div className="ui-accent-card-layout">
            <div className="ui-accent-card-time ui-schedule-session-time">
              {(isLive || isNext) && (
                <span
                  className={`ui-status-pill ${isLive ? "ui-status-pill-live" : "ui-status-pill-next"}`}
                >
                  {isLive ? "Now" : "Next"}
                </span>
              )}
              <p className="ui-session-time-primary">
                <time dateTime={session.beginIso}>{session.beginDisplay}</time>
              </p>
              <p className="ui-card-meta ui-schedule-session-time-end">
                <time dateTime={session.endIso}>{session.endDisplay}</time>
              </p>
            </div>

            <div className="ui-accent-card-main">
              <h3 className="ui-card-title ui-accent-card-title-lg ui-clamp-two">
                {session.title}
              </h3>

              {session.speakers && (
                <p className="ui-card-meta ui-clamp-two">
                  <em>{session.speakers}</em>
                </p>
              )}

              <p className="ui-card-meta ui-clamp-one">{session.locationName}</p>

              {visibleTags.length > 0 && (
                <ul className="ui-chip-list-tight ui-schedule-session-tags">
                  {visibleTags.map((tag) => (
                    <li
                      key={tag.id}
                      className="ui-tag-chip ui-tag-chip-strong ui-schedule-session-tag"
                      style={getAccentStyle(tag.colorBackground)}
                    >
                      {tag.label}
                    </li>
                  ))}
                  {hiddenTagCount > 0 && (
                    <li className="ui-tag-chip ui-tone-muted ui-schedule-session-tag-more">
                      +{hiddenTagCount} more
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </Link>

        <div className="ui-schedule-card-actions">
          <SessionActions
            title={session.title}
            bookmarked={isBookmarked}
            onToggleBookmark={() => toggleBookmark(session.id)}
            calendarFileName={`DEF_CON_${session.contentId}-${session.id}.ics`}
            createCalendar={() =>
              generateICal(
                conf.slug,
                {
                  id: session.contentId,
                  title: session.title,
                },
                {
                  begin: session.beginIso,
                  end: session.endIso,
                  id: session.id,
                },
                session.locationName,
              )
            }
          />
        </div>
      </div>
    </article>
  );
});

ScheduleSessionItem.displayName = "ScheduleSessionItem";

export default ScheduleSessionItem;
