const BOOKMARKS_KEY = "bookmarks";

function readBookmarks(): number[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];

    const seen = new Set<number>();
    const normalized: number[] = [];

    for (const value of raw) {
      const parsed = typeof value === "number" ? value : Number.parseInt(String(value), 10);
      if (!Number.isInteger(parsed) || seen.has(parsed)) continue;
      seen.add(parsed);
      normalized.push(parsed);
    }

    return normalized;
  } catch {
    return [];
  }
}

function writeBookmarks(bookmarks: number[]): boolean {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    window.dispatchEvent(new Event("bookmarks:changed"));
    return true;
  } catch {
    return false;
  }
}

export function toggleBookmark(sessionId: number) {
  const bookmarks = new Set(readBookmarks());
  if (!bookmarks.delete(sessionId)) bookmarks.add(sessionId);
  return writeBookmarks([...bookmarks]);
}

export const getBookmarks = (): number[] => {
  if (typeof window === "undefined") return [];
  return readBookmarks();
};
