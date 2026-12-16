import { afterEach, describe, expect, it, vi } from "vitest";

import { holdPlace } from "./keep-place";

/** 가짜 ResizeObserver — 마지막에 만든 것의 콜백을 손으로 부른다 */
function stubResizeObserver() {
  const ro = { fire: () => {}, disconnected: false };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb: () => void) {
        ro.fire = cb;
      }
      observe() {}
      disconnect() {
        ro.disconnected = true;
      }
    },
  );
  return ro;
}

/** 화면 y 를 바꿀 수 있는 가짜 장소 줄 */
function fakeRow(top: number) {
  const row = { top, isConnected: true, getBoundingClientRect: () => ({ top: row.top }) };
  return row;
}

describe("holdPlace", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("목록이 늘어 줄이 밀리면 밀린 만큼 스크롤을 옮긴다", () => {
    vi.stubGlobal("window", new EventTarget());
    const ro = stubResizeObserver();
    const row = fakeRow(120);
    const scrollBy = vi.fn((dy: number) => (row.top -= dy));
    holdPlace({ list: () => ({}) as HTMLElement, line: () => 0, scrollBy }, row as never);
    row.top = 156; // 위쪽에 날씨 줄 36px 가 늦게 그려졌다
    ro.fire();
    expect(scrollBy).toHaveBeenCalledWith(36);
    expect(row.top).toBe(120);
    ro.fire(); // 다시 늘지 않았으면 옮기지 않는다
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });

  it("사용자가 직접 스크롤하면 놓는다", () => {
    const win = new EventTarget();
    vi.stubGlobal("window", win);
    const ro = stubResizeObserver();
    holdPlace(
      { list: () => ({}) as HTMLElement, line: () => 0, scrollBy: vi.fn() },
      fakeRow(0) as never,
    );
    win.dispatchEvent(new Event("touchstart"));
    expect(ro.disconnected).toBe(true);
  });
});
