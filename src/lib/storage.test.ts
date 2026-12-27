import { afterEach, expect, it, vi } from "vite-plus/test";

import { getBookmarks, toggleBookmark } from "./storage";

afterEach(() => vi.unstubAllGlobals());

it("toggles session IDs without losing older string bookmarks", () => {
  let stored = '["2", 2, 3]';
  const dispatchEvent = vi.fn();
  vi.stubGlobal("window", { dispatchEvent });
  vi.stubGlobal("localStorage", {
    getItem: () => stored,
    setItem: (key: string, value: string) => {
      expect(key).toBe("bookmarks");
      stored = value;
    },
  });
  expect(toggleBookmark(3)).toBe(true);
  expect(getBookmarks()).toEqual([2]);
  expect(toggleBookmark(4)).toBe(true);
  expect(getBookmarks()).toEqual([2, 4]);
  expect(dispatchEvent).toHaveBeenCalledTimes(2);
  expect(dispatchEvent.mock.calls[0]?.[0].type).toBe("bookmarks:changed");
});

it("reports a failed bookmark write without announcing a change", () => {
  const dispatchEvent = vi.fn();
  vi.stubGlobal("window", { dispatchEvent });
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => {
      throw new Error("Storage blocked");
    },
  });
  expect(toggleBookmark(7)).toBe(false);
  expect(dispatchEvent).not.toHaveBeenCalled();
});
