import { describe, expect, it } from "vitest";

import { isTripGone } from "./trip-gone";

describe("isTripGone", () => {
  it("0행 · uuid 아님은 볼 수 없는 여행", () => {
    expect(isTripGone({ code: "PGRST116", message: "0 rows" })).toBe(true);
    expect(isTripGone({ code: "22P02", message: "invalid input syntax for type uuid" })).toBe(true);
  });

  it("연결 실패 · 다른 서버 오류 · 오류 없음은 아니다", () => {
    expect(isTripGone(new TypeError("Failed to fetch"))).toBe(false);
    expect(isTripGone({ code: "500", message: "server" })).toBe(false);
    expect(isTripGone(null)).toBe(false);
  });
});
