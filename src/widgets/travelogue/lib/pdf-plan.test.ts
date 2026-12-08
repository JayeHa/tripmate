import { describe, expect, it } from "vitest";

import type { CrewMember, VisitPhoto } from "@/entities/schedule-item";

import { pdfPageEstimate, pdfPlan } from "./pdf-plan";
import type { Entry, TravelogueDay } from "./travelogue";

const trip = {
  id: "t",
  title: "도쿄",
  start_date: "2026-10-31",
  end_date: "2026-11-04",
  day_summaries: [],
};

/** 테스트용 사진 */
const photo = (key: string) => ({ id: key, photo_key: key }) as VisitPhoto;

/** 테스트용 다녀온 곳 */
function place(id: string, photos: VisitPhoto[], average: number | null = null): Entry {
  return {
    type: "place",
    id,
    time: null,
    emoji: null,
    name: id,
    category: null,
    plain: false,
    note: null,
    photos,
    rating: average === null ? null : { average, people: [] },
  };
}

/** 테스트용 하루 — 필요한 값만 */
function day(over: Partial<TravelogueDay>): TravelogueDay {
  return {
    day: 0,
    title: null,
    open: true,
    entries: [],
    places: 0,
    photos: 0,
    videos: 0,
    notes: 0,
    average: null,
    best: null,
    lines: [],
    collage: [],
    here: null,
    ...over,
  };
}

const days = [
  day({ day: 0, entries: [place("a", [photo("p1"), photo("p2")], 4)], places: 1, photos: 2 }),
  day({
    day: 1,
    title: "신주쿠",
    entries: [place("b", [photo("p2"), photo("p3")], 3)],
    places: 1,
    photos: 2,
  }),
  day({ day: 2, open: false }),
];
const members = [{ name: "정원" }, { name: "김동규" }] as CrewMember[];

describe("pdfPlan", () => {
  it("여행기 전체 — 열린 날만, 표지는 기간 · 박 · 일행 · 첫 사진, 사진 키는 중복 없이", () => {
    const plan = pdfPlan(trip, days, members, null);
    expect(plan.fileName).toBe("도쿄 여행기.pdf");
    expect(plan.cover.meta).toBe("2026.10.31 - 11.4 · 4박 5일 · 정원 · 김동규");
    expect(plan.cover.photo?.photo_key).toBe("p1");
    expect(plan.cover.stats.map((s) => s.value)).toEqual(["2", "4", "0", "★ 3.5"]);
    expect(plan.days.map((d) => [d.number, d.label])).toEqual([
      ["01", "DAY 1 · 10.31 (토)"],
      ["02", "DAY 2 · 11.1 (일)"],
    ]);
    expect(plan.photoKeys).toEqual(["p1", "p2", "p3"]);
  });

  it("그날만 — 그날 쪽 하나 · 파일 이름에 DAY, 숫자도 그날 것. 혼자면 이름이 없다", () => {
    const plan = pdfPlan(trip, days, members.slice(0, 1), 1);
    expect(plan.fileName).toBe("도쿄 여행기 DAY 2.pdf");
    expect(plan.cover.meta).toBe("2026.10.31 - 11.4 · 4박 5일");
    expect(plan.days.map((d) => d.title)).toEqual(["신주쿠"]);
    expect(plan.cover.stats[3].value).toBe("★ 3");
    expect(plan.cover.photo?.photo_key).toBe("p2");
  });

  it("쪽 수 어림 — 표지 + 열린 날마다 한 쪽, 사진 줄이 넘치면 쪽을 더한다", () => {
    expect(pdfPageEstimate(days, null)).toBe(3);
    expect(pdfPageEstimate(days, 1)).toBe(2);
    // 사진 12장(6줄 × 174 + 머리) → 하루가 두 쪽
    const many = [
      day({
        entries: [
          place(
            "a",
            Array.from({ length: 12 }, (_, i) => photo(`p${i}`)),
          ),
        ],
      }),
    ];
    expect(pdfPageEstimate(many, null)).toBe(3);
  });
});
