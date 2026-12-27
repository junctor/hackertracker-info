import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  days: { day: string; label: string; count: number }[];
  selectedDay: string;
  onSelectDay: (day: string) => void;
};

export default function ScheduleDayTabs({ days, selectedDay, onSelectDay }: Props) {
  const trayRef = useRef<HTMLDivElement>(null);
  const [earlier, setEarlier] = useState(false);
  const [later, setLater] = useState(false);
  const selectedIndex = days.findIndex(({ day }) => day === selectedDay);

  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    function updateEdges() {
      if (!tray) return;
      setEarlier(tray.scrollLeft > 2);
      setLater(tray.scrollWidth - tray.clientWidth - tray.scrollLeft > 2);
    }
    function centerSelection() {
      const tab = tray?.querySelectorAll<HTMLElement>('[role="tab"]')[selectedIndex];
      if (!tray || !tab) return;
      // Only move the horizontal tray. Scrolling the page here breaks Back navigation.
      const rect = tab.getBoundingClientRect();
      tray.scrollLeft +=
        rect.left - tray.getBoundingClientRect().left + (rect.width - tray.clientWidth) / 2;
      updateEdges();
    }
    centerSelection();
    const observer = new ResizeObserver(centerSelection);
    observer.observe(tray);
    if (tray.firstElementChild) observer.observe(tray.firstElementChild);
    tray.addEventListener("scroll", updateEdges);
    return () => {
      observer.disconnect();
      tray.removeEventListener("scroll", updateEdges);
    };
  }, [selectedIndex]);

  function scroll(direction: number) {
    const tray = trayRef.current;
    if (tray)
      tray.scrollBy({
        left: direction * tray.clientWidth * 0.75,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = days.length - 1;
    let target: number;
    switch (event.key) {
      case "ArrowLeft":
        target = index === 0 ? last : index - 1;
        break;
      case "ArrowRight":
        target = index === last ? 0 : index + 1;
        break;
      case "Home":
        target = 0;
        break;
      case "End":
        target = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const next = days[target];
    if (!next) return;
    const tabs = trayRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[target]?.focus({ preventScroll: true });
    if (next.day !== selectedDay) onSelectDay(next.day);
  }

  return (
    <div className="ui-schedule-tabs-tray ui-inset-highlight-soft">
      {earlier && (
        <button
          type="button"
          className="ui-btn-base ui-focus-ring ui-schedule-tab-scroll-button ui-schedule-tab-scroll-button-earlier"
          aria-label="Scroll to earlier days"
          onClick={() => scroll(-1)}
        >
          <ChevronLeftIcon className="ui-icon-sm" aria-hidden="true" />
        </button>
      )}
      <div
        ref={trayRef}
        role="tablist"
        aria-label="Schedule days"
        aria-orientation="horizontal"
        className="ui-scrollbar-none ui-schedule-tab-scroll"
      >
        <div className="ui-schedule-tab-list">
          {days.map(({ day, label, count }, index) => (
            <button
              key={day}
              id={`day-tab-${day}`}
              type="button"
              role="tab"
              aria-selected={day === selectedDay}
              aria-controls={`day-panel-${day}`}
              tabIndex={day === selectedDay ? 0 : -1}
              className="ui-focus-ring ui-schedule-day-tab"
              onClick={() => {
                if (day !== selectedDay) onSelectDay(day);
              }}
              onKeyDown={(event) => handleKey(event, index)}
            >
              <span className="ui-schedule-day-tab-title">{label}</span>
              <span className="ui-schedule-day-count">
                {count}
                <span className="ui-visually-hidden">{count === 1 ? " session" : " sessions"}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {later && (
        <button
          type="button"
          className="ui-btn-base ui-focus-ring ui-schedule-tab-scroll-button ui-schedule-tab-scroll-button-later"
          aria-label="Scroll to later days"
          onClick={() => scroll(1)}
        >
          <ChevronRightIcon className="ui-icon-sm" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
