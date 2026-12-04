import type { CrewMember } from "@/entities/schedule-item";
import type { Trip } from "@/entities/trip";
import type { TravelogueDay } from "@/widgets/travelogue";

import { DateHead } from "./date-head";
import { DayDate } from "./day-date";
import { DayEntries } from "./day-entries";

type ContinuousReadProps = {
  tripId: string;
  trip: Trip;
  days: readonly TravelogueDay[];
  holidayOf: (day: number) => string | null;
  uploader: (userId: string | null) => CrewMember | null;
  /** 일행이 있는 여행 — 별점 줄에 사람마다 별점 */
  shared: boolean;
};

/** 날마다의 자리 — PC 목차가 `#day-2` 로 이 자리까지 내린다 */
export const dayAnchor = (day: number) => `day-${day + 1}`;

/**
 * 이어서 — 열린 날을 한 번에 읽는다(아직 안 간 날은 없다). 날마다 고정 날짜 바 → 날짜 머리 → 줄들,
 * 날 사이는 「DAY 1 끝」 구분선 → 44 띄우고 회색 띠(14) 로 확실히 나눈다
 */
export function ContinuousRead({
  tripId,
  trip,
  days,
  holidayOf,
  uploader,
  shared,
}: ContinuousReadProps) {
  const open = days.filter((d) => d.open);
  if (open.length === 0) {
    return <p className="px-5 py-10 text-sm text-route-card-meta">아직 다녀온 날이 없어요</p>;
  }
  return (
    <div className="flex flex-col bg-white pb-15">
      {open.map((d, i) => (
        <section
          key={d.day}
          id={dayAnchor(d.day)}
          aria-label={`DAY ${d.day + 1}`}
          className="relative scroll-mt-[calc(var(--shell-top)+3.25rem)]"
        >
          {i > 0 && (
            <div className="mt-11 h-3.5 border-y border-tag-link-bg bg-surface-muted" aria-hidden />
          )}
          <DateBar startDate={trip.start_date} day={d} holiday={holidayOf(d.day)} />
          <DateHead startDate={trip.start_date} day={d} holiday={holidayOf(d.day)} />
          <DayEntries tripId={tripId} day={d} uploader={uploader} shared={shared} />
          {i < open.length - 1 && <DayEnd day={d.day} />}
        </section>
      ))}
    </div>
  );
}

type DateBarProps = { startDate: string; day: TravelogueDay; holiday: string | null };

/** 위 막대 바로 아래 붙는 날짜 바(42 · 흰 .96 + 흐림) — 「DAY 2」 배지 · 제목 · 오른쪽 날짜. 그날 구간 안에서만 붙는다 */
function DateBar({ startDate, day, holiday }: DateBarProps) {
  return (
    <div className="sticky top-[calc(var(--shell-top)+3.25rem)] z-10 flex h-10.5 items-center gap-2 border-b border-line-card bg-white/96 px-5 backdrop-blur-sm">
      <span className="shrink-0 rounded-pill-sm bg-action px-1.75 py-0.75 text-xs font-extrabold text-white">
        DAY {day.day + 1}
      </span>
      {day.title && (
        <span className="truncate text-sm font-extrabold text-ink-900">{day.title}</span>
      )}
      <DayDate
        startDate={startDate}
        day={day.day}
        holiday={holiday}
        className="ml-auto shrink-0 text-xs text-route-card-meta"
      />
    </div>
  );
}

type DayEndProps = { day: number };

/** 「DAY 1 끝」 — 양옆 1px 선, 12/700 옅은 회색 */
function DayEnd({ day }: DayEndProps) {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-7 text-xs font-bold text-[#C0C5CC]">
      <span className="h-px flex-1 bg-tag-link-bg" />
      DAY {day + 1} 끝
      <span className="h-px flex-1 bg-tag-link-bg" />
    </div>
  );
}
