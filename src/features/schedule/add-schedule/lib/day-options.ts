import type { ScheduleItem } from "@/entities/schedule-item";
import { dateTone, dayParts } from "@/shared/lib/days";

/** 「어느 날에 추가할까요?」 의 한 줄 */
export type DayOption = {
  index: number;
  /** "10.31" */
  date: string;
  /** "토" */
  dow: string;
  /** 그날 제목(하루 요약). 없으면 null */
  title: string | null;
  /** 여행지 공휴일 이름. 아니면 null */
  holiday: string | null;
  /** 토 파랑 · 일 · 공휴일 빨강 */
  tone: "sat" | "sun" | null;
  /** 그날 일정 수 — 메모는 세지 않는다 */
  count: number;
};

type DayOptionsInput = {
  startDate: string;
  totalDays: number;
  items: readonly Pick<ScheduleItem, "day_index" | "kind">[];
  summaries: readonly (string | null)[];
  holidayOf: (day: number) => string | null;
};

/** 여행의 날마다 날짜 · 제목 · 공휴일 · 일정 수(메모 빼고) */
export function dayOptions({
  startDate,
  totalDays,
  items,
  summaries,
  holidayOf,
}: DayOptionsInput): DayOption[] {
  const counts = new Map<number, number>();
  for (const item of items) {
    if (item.kind === "note") continue;
    counts.set(item.day_index, (counts.get(item.day_index) ?? 0) + 1);
  }
  return Array.from({ length: totalDays }, (_, index) => {
    const holiday = holidayOf(index);
    return {
      index,
      ...dayParts(startDate, index),
      title: summaries[index] || null,
      holiday,
      tone: dateTone(startDate, index, !!holiday),
      count: counts.get(index) ?? 0,
    };
  });
}

/** 「day 2 · 11.1 (일)」 */
export function dayOptionLabel(o: Pick<DayOption, "index" | "date" | "dow">): string {
  return `day ${o.index + 1} · ${o.date} (${o.dow})`;
}
