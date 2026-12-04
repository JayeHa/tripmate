import type { CrewMember } from "@/entities/schedule-item";
import type { TravelogueDay } from "@/widgets/travelogue";

import { EntryRow } from "./entry-row";

type DayEntriesProps = {
  tripId: string;
  day: TravelogueDay;
  uploader: (userId: string | null) => CrewMember | null;
  /** 일행이 있는 여행 — 별점 줄에 사람마다 별점 */
  shared: boolean;
};

/**
 * 하루의 줄들(사이 28) — 장소 블록 · 이동 → 여행 중 오늘이면 「📍 지금 ○○에 있어요 · 이어서 쓰여요」.
 * 다녀온 곳이 없으면 「아직 다녀온 곳이 없어요」. 그날 읽기와 이어서가 함께 쓴다
 */
export function DayEntries({ tripId, day, uploader, shared }: DayEntriesProps) {
  return (
    <div className="flex flex-col gap-7 pt-6">
      {day.entries.map((e) => (
        <EntryRow key={e.id} tripId={tripId} entry={e} uploader={uploader} shared={shared} />
      ))}
      {day.entries.length === 0 && !day.here && (
        <p className="px-5 text-sm text-route-card-meta">아직 다녀온 곳이 없어요</p>
      )}
      {day.here && (
        <p className="mx-5 rounded-memo bg-visited-soft px-4 py-3 text-sm font-bold text-visited-text">
          📍 지금 {day.here}에 있어요 · 이어서 쓰여요
        </p>
      )}
    </div>
  );
}
