import { describe, expect, it } from "vitest";

import type { VisitPhoto } from "@/entities/schedule-item";

import { ogCoverPhoto } from "./og-cover";

/** 테스트용 사진 */
const photo = (id: string, item_id: string, position: number) =>
  ({ id, item_id, position, created_at: "2026-11-01T00:00:00Z" }) as VisitPhoto;

describe("ogCoverPhoto", () => {
  it("날 → 놓은 순서로 처음 일정의 맨 앞 사진", () => {
    const items = [
      { id: "b", day_index: 1, position: 0 },
      { id: "a2", day_index: 0, position: 2 },
      { id: "a1", day_index: 0, position: 1 },
    ];
    const photos = [
      photo("p3", "b", 0),
      photo("p2", "a2", 0),
      photo("p1b", "a1", 1),
      photo("p1a", "a1", 0),
    ];
    expect(ogCoverPhoto(items, photos)?.id).toBe("p1a");
  });

  it("사진이 없거나 일정에 없는 사진뿐이면 null", () => {
    expect(ogCoverPhoto([{ id: "a", day_index: 0, position: 0 }], [])).toBeNull();
    expect(ogCoverPhoto([], [photo("x", "gone", 0)])).toBeNull();
  });
});
