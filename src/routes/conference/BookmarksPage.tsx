import { useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router";

import Head from "@/components/Head";
import ConferenceLayout from "@/features/app-shell/ConferenceLayout";
import ConferenceLoadingScreen from "@/features/app-shell/ConferenceLoadingScreen";
import ErrorScreen from "@/features/app-shell/ErrorScreen";
import ScheduleSessions from "@/features/schedule/ScheduleSessions";
import { isScheduleSessionLive } from "@/features/schedule/scheduleTime";
import { ConferenceManifest } from "@/lib/conferences";
import { useBookmarks } from "@/lib/hooks/useBookmarks";
import { useConferenceResourceJson } from "@/lib/hooks/useConferenceJson";
import { useNowSeconds } from "@/lib/hooks/useNowSeconds";
import { bookmarkedScheduleDaysFromResource } from "@/lib/scheduleBrowse";
import { ScheduleBrowseView } from "@/lib/types/ht-types/views";
import { PageId } from "@/lib/types/page-meta";

type BookmarksPageProps = {
  conf: ConferenceManifest;
  activePageId: PageId;
};

export default function BookmarksPage({ conf, activePageId }: BookmarksPageProps) {
  const nowSeconds = useNowSeconds();
  const {
    data: scheduleResource,
    error,
    isLoading,
  } = useConferenceResourceJson<ScheduleBrowseView>(conf, "scheduleBrowse");

  const bookmarks = useBookmarks();

  const days = useMemo(() => {
    return bookmarkedScheduleDaysFromResource(scheduleResource, bookmarks);
  }, [bookmarks, scheduleResource]);

  const defaultDay = useMemo(() => {
    if (days.length === 0) return null;
    for (const { day, sessions } of days) {
      for (const session of sessions) {
        if (isScheduleSessionLive(session, nowSeconds)) {
          return day;
        }
      }
    }
    return days[0].day;
  }, [days, nowSeconds]);

  const [params, setParams] = useSearchParams();
  const selectedDay = params.get("day");

  const resolvedDay = useMemo(() => {
    if (selectedDay && days.some(({ day }) => day === selectedDay)) {
      return selectedDay;
    }
    return defaultDay;
  }, [defaultDay, days, selectedDay]);

  const handleSelectDay = useCallback(
    (day: string) => {
      const next = new URLSearchParams(params);
      next.set("day", day);
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  if (isLoading) {
    return <ConferenceLoadingScreen conference={conf} activePageId={activePageId} />;
  }
  if (error || !scheduleResource) return <ErrorScreen />;

  return (
    <>
      <Head>
        <title>Bookmarks | {conf.name}</title>
        <meta name="description" content={`${conf.name} saved schedule sessions.`} />
      </Head>
      <ConferenceLayout conference={conf} activePageId={activePageId}>
        <h1 className="ui-heading-1 ui-container ui-page-title-centered">Bookmarks</h1>
        {bookmarks.length === 0 ? (
          <div className="ui-container ui-empty-state ui-page-empty-offset">
            <p>No bookmarks yet.</p>
            <Link
              to={`/${conf.slug}/schedule/`}
              className="ui-btn-base ui-btn-secondary ui-focus-ring ui-empty-state-action"
            >
              Browse Schedule
            </Link>
          </div>
        ) : days.length > 0 && resolvedDay ? (
          <ScheduleSessions
            conf={conf}
            days={days}
            selectedDay={resolvedDay}
            onSelectDay={handleSelectDay}
            bookmarks={bookmarks}
            nowSeconds={nowSeconds}
            activeFilter="bookmarks"
          />
        ) : (
          <div className="ui-container ui-empty-state ui-page-empty-offset">
            <p>No saved sessions are available in this conference data.</p>
            <Link
              to={`/${conf.slug}/schedule/`}
              className="ui-btn-base ui-btn-secondary ui-focus-ring ui-empty-state-action"
            >
              View Schedule
            </Link>
          </div>
        )}
      </ConferenceLayout>
    </>
  );
}
