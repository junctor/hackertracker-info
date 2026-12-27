import { useEffect, useState } from "react";

import { getBookmarks } from "@/lib/storage";

// Subscribe once per page, regardless of how many sessions are visible.
export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(getBookmarks);
  useEffect(() => {
    function sync(event: Event) {
      if (event instanceof StorageEvent && event.key !== null && event.key !== "bookmarks") return;
      setBookmarks(getBookmarks());
    }
    window.addEventListener("storage", sync);
    window.addEventListener("bookmarks:changed", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("bookmarks:changed", sync);
    };
  }, []);
  return bookmarks;
}
