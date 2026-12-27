import { BookmarkIcon as BookmarkOutline, CalendarIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";
import { useId } from "react";

import { useTransientStatus } from "@/lib/hooks/useTransientStatus";
import { openICal } from "@/lib/ical";

type Props = {
  title: string;
  bookmarked: boolean;
  onToggleBookmark: () => boolean | void;
  calendarFileName: string;
  createCalendar: () => string | null;
};

export default function SessionActions({
  title,
  bookmarked,
  onToggleBookmark,
  calendarFileName,
  createCalendar,
}: Props) {
  const statusId = useId();
  const [status, setStatus] = useTransientStatus();
  const calendarLabel = `Download iCalendar event for ${title}`;
  const bookmarkLabel = `${bookmarked ? "Remove" : "Add"} bookmark for ${title}`;
  const BookmarkIcon = bookmarked ? BookmarkSolid : BookmarkOutline;
  function download() {
    try {
      const calendar = createCalendar();
      if (!calendar) {
        setStatus("Calendar dates are unavailable.");
        return;
      }
      openICal(calendar, calendarFileName);
      setStatus("Calendar download started.");
    } catch {
      setStatus("Could not download the calendar file.");
    }
  }
  return (
    <>
      <button
        type="button"
        title={calendarLabel}
        aria-label={calendarLabel}
        aria-describedby={status ? statusId : undefined}
        className="ui-icon-plain"
        onClick={(event) => {
          event.stopPropagation();
          download();
        }}
      >
        <CalendarIcon className="ui-icon-sm" aria-hidden="true" />
      </button>
      <button
        type="button"
        title={bookmarkLabel}
        aria-label={bookmarkLabel}
        aria-pressed={bookmarked}
        aria-describedby={status ? statusId : undefined}
        className="ui-icon-plain bookmark-button"
        onClick={(event) => {
          event.stopPropagation();
          if (onToggleBookmark() === false) {
            setStatus("Could not update bookmarks.");
            return;
          }
          setStatus(bookmarked ? "Bookmark removed." : "Bookmark added.");
        }}
      >
        <BookmarkIcon className="ui-icon-sm" aria-hidden="true" />
      </button>
      {status && (
        <span id={statusId} role="status" className="ui-action-status">
          {status}
        </span>
      )}
    </>
  );
}
