import { expect, it } from "vite-plus/test";

import { generateICal } from "./calendar";

const session = { id: 2, begin: "2026-08-07T16:00:00Z", end: "2026-08-07T17:00:00Z" };

it("keeps info event identities and URLs while escaping exported text", () => {
  const calendar = generateICal(
    "defcon34",
    { id: 1, title: "Talk, Q&A", description: "Line one\r\nLine two" },
    session,
  );
  expect(calendar).toContain("UID:defcon-1-2@info.defcon.org");
  expect(calendar).toContain("URL:https://info.defcon.org/defcon34/content/1");
  expect(calendar).toContain("SUMMARY:Talk\\, Q&A");
  expect(calendar).toContain("DESCRIPTION:Line one\\nLine two");
  expect(calendar).toContain("DTSTART:20260807T160000Z");
});

it("rejects an end time before the start", () => {
  expect(() =>
    generateICal("defcon34", { id: 1, title: "Talk" }, { ...session, end: "2026-08-07T15:00:00Z" }),
  ).toThrow(RangeError);
});
