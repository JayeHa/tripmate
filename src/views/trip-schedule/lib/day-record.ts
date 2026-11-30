import {
  placeKeyOf,
  type RatingStars,
  type TimelineRow,
  type VisitNotesByItem,
  type VisitPhoto,
  type VisitPhotosByItem,
} from "@/entities/schedule-item";

import type { RecordStop } from "./record";

/** 그날 기록 모드의 개수 — day 머리 진행 · 「📖 여행기로 보기」 · 하루 끝 카드가 함께 쓴다 */
export type DayRecord = {
  /** 장소 수(항공편은 세지 않는다) */
  total: number;
  done: number;
  passed: number;
  /** 다녀온 장소에 붙인 사진 · 영상 수 */
  photos: number;
  /** 다녀온 장소 중 기록 글이 있는 곳 수 */
  notes: number;
  /** 다녀온 장소 중 내가 별점을 매긴 장소 수(같은 장소는 한 번) */
  rated: number;
  /** 다녀온 장소의 사진 · 영상을 일정 순서대로 — 하루 끝 카드의 사진 칸 */
  media: VisitPhoto[];
  /** 모든 장소에 다녀왔어요 · 패스를 표시했다(장소가 없으면 false) */
  allChecked: boolean;
  /** 하루 끝 카드를 띄울 기록이 있다 — 사진이나 글. 별점만이면 띄우지 않는다(결정 24) */
  hasRecord: boolean;
};

type Stop = { row: TimelineRow };
type RecordValues = { photos: VisitPhotosByItem; notes: VisitNotesByItem; stars: RatingStars };

/**
 * 그날의 기록 개수. 보이는 것만 센다 — 다녀감을 되돌려도 별점 · 글은 남아 있지만 카드에 그 줄이 없다.
 * tones 가 null(계획 모드)이면 모두 0
 */
export function dayRecordOf(
  stops: readonly Stop[],
  tones: readonly RecordStop[] | null,
  record: RecordValues,
): DayRecord {
  const places = tones?.filter((t) => t.tone !== "plan") ?? [];
  const done = stops.filter((_, i) => tones?.[i].tone === "done");
  const passed = places.filter((t) => t.tone === "pass").length;
  const media = done.flatMap((s) => record.photos[s.row.item.id] ?? []);
  const notes = done.filter((s) => record.notes[s.row.item.id]).length;
  const rated = new Set(
    done.filter((s) => record.stars[s.row.item.id]).map((s) => placeKeyOf(s.row.item)),
  ).size;
  return {
    total: places.length,
    done: done.length,
    passed,
    photos: media.length,
    notes,
    rated,
    media,
    allChecked: places.length > 0 && done.length + passed === places.length,
    hasRecord: media.length > 0 || notes > 0,
  };
}
