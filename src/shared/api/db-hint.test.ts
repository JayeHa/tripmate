import { describe, expect, it } from "vitest";

import { dbHint } from "./db-hint";

describe("dbHint", () => {
  it("PostgrestError 모양의 hint 를 읽는다", () => {
    expect(dbHint({ code: "P0001", message: "x", hint: "home_changed" })).toBe("home_changed");
  });

  it("hint 가 없거나 비었거나 오류가 아니면 undefined", () => {
    expect(dbHint(new Error("home currency changed by someone else"))).toBeUndefined();
    expect(dbHint({ hint: "" })).toBeUndefined();
    expect(dbHint({ hint: null })).toBeUndefined();
    expect(dbHint(null)).toBeUndefined();
    expect(dbHint("home_changed")).toBeUndefined();
  });
});
