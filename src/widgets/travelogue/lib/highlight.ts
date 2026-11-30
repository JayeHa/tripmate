import type { VisitPhoto } from "@/entities/schedule-item";

import type { TravelogueDay } from "./travelogue";

/** 여행 홈 「여행기」 카드에 보일 것 */
export type TravelogueHighlight = {
  /** 사진 · 영상 수 */
  media: number;
  /** 기록 글 수 */
  notes: number;
  /** 콜라주 3칸 — 다녀온 순서로(장소마다 대표가 먼저). 첫 칸이 큰 칸 */
  collage: VisitPhoto[];
  /** 콜라주에 다 못 넣은 수 — 오른쪽 아래 칸 「+n」. 없으면 0 */
  more: number;
  /** 대표 글 한 줄 — 가장 앞의 기록 글 첫 줄. 없으면 null */
  line: string | null;
  /** 여행 전체에서 일행 평균이 가장 높은 장소(같으면 앞의 날). 아무도 안 매겼으면 null */
  best: { name: string; average: number } | null;
};

/**
 * 여행 홈 「여행기」 카드 — 사진이나 기록 글이 하나라도 있을 때만(별점만이면 null, 일정 하루 끝 카드와 같은 기준).
 * 열린 날(끝난 여행은 모든 날)만 센다
 */
export function travelogueHighlight(days: readonly TravelogueDay[]): TravelogueHighlight | null {
  const open = days.filter((d) => d.open);
  const media = open.reduce((n, d) => n + d.photos + d.videos, 0);
  const notes = open.reduce((n, d) => n + d.notes, 0);
  if (media === 0 && notes === 0) return null;
  const all = open.flatMap((d) => d.collage);
  const best = open.reduce<TravelogueHighlight["best"]>(
    (top, d) => (d.best && (!top || d.best.average > top.average) ? d.best : top),
    null,
  );
  return {
    media,
    notes,
    collage: all.slice(0, 3),
    more: Math.max(0, media - 3),
    line: open.flatMap((d) => d.lines)[0]?.text ?? null,
    best,
  };
}
