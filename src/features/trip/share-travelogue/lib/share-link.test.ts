import { describe, expect, it } from "vitest";

import { sharedTravelogueUrl } from "./share-link";

describe("sharedTravelogueUrl", () => {
  it("여행기 전체는 토큰 주소, 그날만이면 1부터 센 ?day=", () => {
    expect(sharedTravelogueUrl("https://a.app", "abc", null)).toBe("https://a.app/t/abc");
    expect(sharedTravelogueUrl("https://a.app", "abc", 0)).toBe("https://a.app/t/abc?day=1");
    expect(sharedTravelogueUrl("https://a.app", "abc", 2)).toBe("https://a.app/t/abc?day=3");
  });
});
