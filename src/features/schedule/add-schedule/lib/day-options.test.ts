import { describe, expect, it } from "vitest";

import { dayOptionLabel, dayOptions } from "./day-options";

/** 일정 — 날 · 종류만 */
const item = (day_index: number, kind = "place") => ({ day_index, kind });

describe("dayOptions", () => {
  // 2026-10-31 은 토요일, 11-01 은 일요일, 11-03 은 공휴일(화)
  const base = {
    startDate: "2026-10-31",
    totalDays: 4,
    summaries: ["도착", "", null] as (string | null)[],
    holidayOf: (day: number) => (day === 3 ? "문화의 날" : null),
  };

  it("날마다 날짜 · 제목 · 공휴일 · 색", () => {
    const days = dayOptions({ ...base, items: [] });
    expect(days.map((d) => [d.date, d.dow, d.title, d.holiday, d.tone])).toEqual([
      ["10.31", "토", "도착", null, "sat"],
      ["11.1", "일", null, null, "sun"],
      ["11.2", "월", null, null, null],
      ["11.3", "화", null, "문화의 날", "sun"],
    ]);
  });

  it("일정 수는 메모를 빼고 센다", () => {
    const items = [item(0), item(0, "flight"), item(0, "note"), item(2)];
    expect(dayOptions({ ...base, items }).map((d) => d.count)).toEqual([2, 0, 1, 0]);
  });
});

describe("dayOptionLabel", () => {
  it("day 는 1부터", () => {
    expect(dayOptionLabel({ index: 1, date: "11.1", dow: "일" })).toBe("day 2 · 11.1 (일)");
  });
});
