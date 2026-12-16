import { type RefObject, useMemo } from "react";

import type { ScrollPlace } from "./keep-place";

/** 칸이 스크롤되는 목록(PC)의 자리 — 기준선은 칸 위, 스크롤은 칸을 옮긴다 */
export function usePanePlace(
  pane: RefObject<HTMLElement | null>,
  list: RefObject<HTMLElement | null>,
): ScrollPlace {
  return useMemo(
    () => ({
      list: () => list.current,
      line: () => pane.current?.getBoundingClientRect().top ?? 0,
      scrollBy: (dy) => pane.current?.scrollBy({ top: dy, behavior: "instant" }),
    }),
    [pane, list],
  );
}
