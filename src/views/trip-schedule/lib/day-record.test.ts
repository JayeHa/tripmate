import { describe, expect, it } from "vitest";

import type { TimelineRow, VisitPhoto } from "@/entities/schedule-item";

import { dayRecordOf } from "./day-record";
import type { RecordStop } from "./record";

/** 테스트용 역 — id 와 장소(같은 장소면 같은 place id) */
function stop(id: string, place = id): { row: TimelineRow } {
  return { row: { item: { id, place: { id: place, google_place_id: null } } } as TimelineRow };
}

/** 테스트용 방문 모양 */
function tone(t: RecordStop["tone"]): RecordStop {
  return { tone: t, reached: false, next: false, dim: false };
}

/** 테스트용 사진 */
function photo(id: string): VisitPhoto {
  return { id } as VisitPhoto;
}

const stops = [stop("a", "p1"), stop("f"), stop("b", "p1"), stop("c")];
const record = {
  photos: { a: [photo("1"), photo("2")], c: [photo("3")] },
  notes: { b: { body: "좋았다" } },
  stars: { a: 4, b: 4, c: 3 },
} as unknown as Parameters<typeof dayRecordOf>[2];

describe("dayRecordOf", () => {
  it("다녀온 장소만 센다 — 사진은 일정 순서대로, 같은 장소 별점은 한 번", () => {
    const r = dayRecordOf(stops, [tone("done"), tone("plan"), tone("done"), tone("todo")], record);
    expect(r).toMatchObject({ total: 3, done: 2, passed: 0, photos: 2, notes: 1, rated: 1 });
    expect(r.media.map((p) => p.id)).toEqual(["1", "2"]);
    expect(r.allChecked).toBe(false);
    expect(r.hasRecord).toBe(true);
  });

  it("모든 장소에 다녀왔어요 · 패스를 표시하면 다 체크(항공편은 세지 않는다)", () => {
    const r = dayRecordOf(stops, [tone("done"), tone("plan"), tone("pass"), tone("done")], record);
    expect(r).toMatchObject({ done: 2, passed: 1, allChecked: true, photos: 3 });
  });

  it("별점만 있으면 하루 끝 카드를 띄울 기록이 아니다", () => {
    const r = dayRecordOf(stops, [tone("done"), tone("plan"), tone("todo"), tone("todo")], {
      ...record,
      photos: {},
    });
    expect(r).toMatchObject({ rated: 1, notes: 0, photos: 0, hasRecord: false });
  });

  it("계획 모드(tones 없음)나 장소가 없으면 모두 0 · 다 체크 아님", () => {
    expect(dayRecordOf(stops, null, record)).toMatchObject({
      total: 0,
      done: 0,
      allChecked: false,
    });
    expect(dayRecordOf([], [], record).allChecked).toBe(false);
  });
});
