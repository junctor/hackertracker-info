import { useCallback, useState } from "react";
import { useLocation } from "react-router";

// Restore expanded lists when returning from a detail route within this tab.
const expandedLists = new Map<string, number>();

export function useVisibleCount(batchSize: number, listKey: string, remember = false) {
  const location = useLocation();
  const key = remember ? JSON.stringify([location.key, location.pathname, listKey]) : listKey;
  const initial = (remember && expandedLists.get(key)) || batchSize;
  const [page, setPage] = useState({ key, count: initial });
  if (page.key !== key) setPage({ key, count: initial });

  const showMore = useCallback(() => {
    const count = page.count + batchSize;
    if (remember) {
      expandedLists.set(key, count);
      if (expandedLists.size > 32) expandedLists.delete(expandedLists.keys().next().value!);
    }
    setPage({ key, count });
  }, [batchSize, key, page.count, remember]);

  // Attach to the optional Show more button. Keyboard and manual paging still work.
  const loadMoreRef = useCallback(
    (button: HTMLButtonElement | null) => {
      if (!button || !window.IntersectionObserver) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) showMore();
        },
        { rootMargin: "600px 0px" },
      );
      observer.observe(button);
      return () => observer.disconnect();
    },
    [showMore],
  );

  return [page.count, showMore, loadMoreRef] as const;
}
