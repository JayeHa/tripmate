import { describe, expect, it } from "vitest";

import { runsOf } from "./pdf-qr";

describe("runsOf", () => {
  it("이어진 검은 칸을 하나로 묶는다", () => {
    expect(runsOf([true, true, false, true, false, false, true, true, true])).toEqual([
      { x: 0, w: 2 },
      { x: 3, w: 1 },
      { x: 6, w: 3 },
    ]);
    expect(runsOf([false, false])).toEqual([]);
  });
});
