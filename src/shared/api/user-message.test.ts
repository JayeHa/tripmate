import { onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "./post-json";
import { OfflineError } from "./sync";
import { userMessage } from "./user-message";

describe("userMessage", () => {
  afterEach(() => {
    onlineManager.setOnline(true);
    vi.restoreAllMocks();
  });

  it("오프라인 · 서버에 닿지 못함은 연결 문구", () => {
    expect(userMessage(new OfflineError(), "x")).toContain("오프라인");
    onlineManager.setOnline(false);
    expect(userMessage({ message: "boom" }, "x")).toContain("오프라인");
    onlineManager.setOnline(true);
    expect(userMessage(new TypeError("Failed to fetch"), "x")).toContain("연결하지 못했어요");
  });

  it("ApiError · 아는 코드 · 앱의 한국어 문장은 그 문구", () => {
    expect(userMessage(new ApiError("너무 많이 요청했어요", 429), "x")).toBe(
      "너무 많이 요청했어요",
    );
    expect(userMessage({ code: "42501", message: "permission denied for table trips" }, "x")).toBe(
      "이 여행에서 할 수 없는 일이에요",
    );
    expect(userMessage(new Error("이미 지워진 항공편이에요"), "x")).toBe(
      "이미 지워진 항공편이에요",
    );
  });

  it("영어 원문은 fallback 으로 바꾸고 콘솔에 남긴다", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const raw = { code: "P0001", message: "invalid invite token" };
    expect(userMessage(raw, "참여하지 못했어요")).toBe("참여하지 못했어요");
    expect(log).toHaveBeenCalledWith(raw);
  });
});
