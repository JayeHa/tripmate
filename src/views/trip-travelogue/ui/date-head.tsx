import type { TravelogueDay } from "@/widgets/travelogue";

import { DayDate } from "./day-date";

type DateHeadProps = { startDate: string; day: TravelogueDay; holiday: string | null };

/** 날짜 머리 — 큰 숫자 「02」(44/900 파랑) + 「DAY 2」 · 날짜 → 제목 24/800 → 칩(「3곳 다녀옴」 · 「📷 2」 · 「★ 4.3」) → 아래 선 */
export function DateHead({ startDate, day, holiday }: DateHeadProps) {
  const chips = [
    `${day.places}곳 다녀옴`,
    day.photos + day.videos > 0 && `📷 ${day.photos + day.videos}`,
    day.average !== null && `★ ${day.average}`,
  ].filter(Boolean);
  return (
    <header className="flex flex-col gap-2.5 border-b border-line-card px-5 pt-6.5 pb-4.5">
      <div className="flex items-end gap-2.5">
        <span className="text-[44px]/none font-black tracking-[-0.03em] text-action">
          {String(day.day + 1).padStart(2, "0")}
        </span>
        <span className="flex flex-col pb-1">
          <span className="text-xs font-extrabold text-action">DAY {day.day + 1}</span>
          <DayDate
            startDate={startDate}
            day={day.day}
            holiday={holiday}
            className="text-[13px] text-route-walk-text"
          />
        </span>
      </div>
      {day.title && (
        <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-ink-900">{day.title}</h2>
      )}
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span
            key={String(c)}
            className="rounded-xl bg-surface-muted px-2.5 py-1 text-xs font-bold text-ink-700"
          >
            {c}
          </span>
        ))}
      </div>
    </header>
  );
}
