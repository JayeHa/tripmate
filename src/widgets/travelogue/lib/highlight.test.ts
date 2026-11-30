import { describe, expect, it } from "vitest";

import type { VisitPhoto } from "@/entities/schedule-item";

import { travelogueHighlight } from "./highlight";
import type { TravelogueDay } from "./travelogue";

/** 테스트용 사진 */
const photo = (id: string) => ({ id }) as VisitPhoto;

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

describe("travelogueHighlight", () => {
  it("사진 · 글을 모으고, 콜라주는 앞의 3장 + 나머지 수, 대표 글은 가장 앞의 줄", () => {
    const h = travelogueHighlight([
      day({ photos: 2, collage: [photo("a"), photo("b")], lines: [{ id: "1", text: "첫 줄" }] }),
      day({
        photos: 2,
        videos: 1,
        notes: 2,
        collage: [photo("c"), photo("d"), photo("e")],
        lines: [{ id: "2", text: "둘째" }],
      }),
    ]);
    expect(h).toMatchObject({ media: 5, notes: 2, more: 2, line: "첫 줄" });
    expect(h?.collage.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("베스트는 여행 전체에서 평균이 가장 높은 곳, 같으면 앞의 날", () => {
    const h = travelogueHighlight([
      day({ notes: 1, best: { name: "가", average: 4.5 } }),
      day({ notes: 1, best: { name: "나", average: 4.5 } }),
      day({ notes: 1, best: { name: "다", average: 3 } }),
    ]);
    expect(h?.best).toEqual({ name: "가", average: 4.5 });
  });

  it("별점만 있거나 열리지 않은 날의 기록뿐이면 null", () => {
    expect(travelogueHighlight([day({ best: { name: "가", average: 5 } })])).toBeNull();
    expect(travelogueHighlight([day({ open: false, photos: 3 })])).toBeNull();
  });
});
