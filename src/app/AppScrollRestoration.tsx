import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

type RouteSnapshot = {
  key: string;
  pathname: string;
  search: string;
  hash: string;
};

type ScrollPosition = {
  x: number;
  y: number;
};

function hasQueryId(search: string) {
  return new URLSearchParams(search).has("id");
}

function hasPathId(pathname: string) {
  const [, routeSegment, idSegment] = pathname.split("/").filter(Boolean);

  return Boolean(
    idSegment &&
    [
      "communities",
      "contests",
      "content",
      "departments",
      "documents",
      "exhibitors",
      "organizations",
      "people",
      "tags",
      "vendors",
      "villages",
    ].includes(routeSegment ?? ""),
  );
}

function shouldResetScroll(previous: RouteSnapshot | null, current: RouteSnapshot) {
  if (!previous) return true;
  if (current.hash && current.hash !== previous.hash) return true;
  if (current.pathname !== previous.pathname) return true;

  return false;
}

function scrollToHash(hash: string) {
  let frameId = 0;
  const expiresAt = performance.now() + 2_000;
  const id = decodeURIComponent(hash.slice(1));

  const scrollIfReady = () => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView();
      return;
    }

    if (performance.now() < expiresAt) {
      frameId = window.requestAnimationFrame(scrollIfReady);
    }
  };

  scrollIfReady();

  return () => {
    if (frameId) {
      window.cancelAnimationFrame(frameId);
    }
  };
}

function scrollToLocationTarget(location: RouteSnapshot) {
  if (!location.hash) {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return undefined;
  }

  try {
    const cancelHashScroll = scrollToHash(location.hash);
    return cancelHashScroll;
  } catch {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return undefined;
  }
}

// Data and virtual lists can arrive after the history navigation commits.
function restorePosition({ x, y }: ScrollPosition) {
  function restore() {
    window.scrollTo({ top: y, left: x, behavior: "instant" });
    return Math.abs(window.scrollY - y) < 2;
  }
  if (restore() || typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(() => {
    if (restore()) stop();
  });
  const timeout = window.setTimeout(stop, 2000);
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  function stop() {
    window.clearTimeout(timeout);
    observer.disconnect();
    for (const event of events) window.removeEventListener(event, stop);
  }
  for (const event of events) window.addEventListener(event, stop, { passive: true });
  observer.observe(document.body);
  return stop;
}

function toSnapshot(location: RouteSnapshot): RouteSnapshot {
  return {
    key: location.key,
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  };
}

export default function AppScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousLocationRef = useRef<RouteSnapshot | null>(null);
  const scrollPositionsRef = useRef(new Map<string, ScrollPosition>());

  useLayoutEffect(() => {
    if (!("scrollRestoration" in window.history)) return undefined;

    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const currentLocation = toSnapshot(location);
    const previousLocation = previousLocationRef.current;
    const scrollPositions = scrollPositionsRef.current;
    const isDetailRoute = hasPathId(currentLocation.pathname) || hasQueryId(currentLocation.search);
    let cancelPendingScroll: (() => void) | undefined;

    if (navigationType === "POP" && !isDetailRoute) {
      const savedPosition = scrollPositions.get(currentLocation.key);

      if (savedPosition) {
        cancelPendingScroll = restorePosition(savedPosition);
      } else if (shouldResetScroll(previousLocation, currentLocation)) {
        cancelPendingScroll = scrollToLocationTarget(currentLocation);
      }
    } else if (shouldResetScroll(previousLocation, currentLocation)) {
      cancelPendingScroll = scrollToLocationTarget(currentLocation);
    }

    previousLocationRef.current = currentLocation;

    return () => {
      scrollPositions.set(currentLocation.key, {
        x: window.scrollX,
        y: window.scrollY,
      });
      if (scrollPositions.size > 100) scrollPositions.delete(scrollPositions.keys().next().value!);
      cancelPendingScroll?.();
    };
  }, [location, navigationType]);

  return null;
}
