import type { ScheduleItem, VisitPhoto } from "@/entities/schedule-item";

/**
 * 공유 링크 미리보기(OG) 그림의 대표 사진 — 일정 순서(날 → 놓은 순서)로 처음 다녀온 곳의 맨 앞 사진 · 영상 표지.
 * 여행기 표지 · PDF 표지와 같은 「맨 앞 = 대표」 규칙. 재료(get_shared_travelogue)의 사진은 이미 다녀온 곳 것뿐이다. 없으면 null
 */
export function ogCoverPhoto(
  items: readonly Pick<ScheduleItem, "id" | "day_index" | "position">[],
  photos: readonly VisitPhoto[],
): VisitPhoto | null {
  const order = new Map(
    items
      .toSorted((a, b) => a.day_index - b.day_index || a.position - b.position)
      .map((it, i) => [it.id, i]),
  );
  const ranked = photos
    .filter((p) => order.has(p.item_id))
    .toSorted(
      (a, b) =>
        order.get(a.item_id)! - order.get(b.item_id)! ||
        a.position - b.position ||
        a.created_at.localeCompare(b.created_at),
    );
  return ranked[0] ?? null;
}
