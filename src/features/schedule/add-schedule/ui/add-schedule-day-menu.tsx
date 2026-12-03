import { Check } from "lucide-react";

import { cn } from "@/shared/lib/utils";

import type { DayOption } from "../lib/day-options";

/** 날짜 글자색 — 토 파랑 · 일 · 공휴일 빨강(일정 day 머리와 같은 색) */
export const TONE = { sat: "text-brand", sun: "text-destructive" } as const;

type AddScheduleDayMenuProps = {
  days: DayOption[];
  dayIndex: number;
  onPick: (day: number) => void;
  onClose: () => void;
};

/**
 * 「어느 날에 추가할까요?」 — 머리(64) 바로 아래 좌우 16 의 흰 목록(최대 440, 넘치면 스크롤)과 뒤 딤.
 * 딤을 누르면 닫힌다. 날마다 DAY 상자 · 그날 제목 · 날짜(공휴일 이름) · 일정 n개, 고른 날은 ✓
 */
export function AddScheduleDayMenu({ days, dayIndex, onPick, onClose }: AddScheduleDayMenuProps) {
  return (
    <>
      <button
        type="button"
        aria-label="날짜 목록 닫기"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-x-0 top-16 bottom-0 z-10 bg-[rgba(17,17,17,.28)]"
      />
      <div className="absolute inset-x-4 top-16 z-10 flex max-h-110 flex-col overflow-y-auto rounded-[16px] bg-white py-2 shadow-[0_12px_32px_rgba(0,0,0,.18)]">
        <p className="px-4 pt-1.5 pb-1 text-xs font-extrabold text-route-walk-text">
          어느 날에 추가할까요?
        </p>
        {days.map((d) => (
          <DayRow key={d.index} day={d} selected={d.index === dayIndex} onPick={onPick} />
        ))}
      </div>
    </>
  );
}

type DayRowProps = { day: DayOption; selected: boolean; onPick: (day: number) => void };

/** 56 줄 — 40 상자(DAY + 숫자) · 제목 · 날짜 · 일정 n개 · 고르면 ✓ */
function DayRow({ day, selected, onPick }: DayRowProps) {
  const date = `${day.date} (${day.dow})${day.holiday ? ` · ${day.holiday}` : ""}`;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onPick(day.index)}
      className={cn(
        "flex h-14 shrink-0 items-center gap-3 px-4 text-left",
        selected ? "bg-brand-faint" : "hover:bg-[#F7F9FC]",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 flex-col items-center justify-center rounded-[11px] leading-none",
          selected ? "bg-brand text-white" : "bg-surface-muted text-[#4B5563]",
        )}
      >
        <span className="text-[8px] font-extrabold">DAY</span>
        <span className="text-[15px] font-black">{day.index + 1}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-extrabold text-ink-900">
          {day.title || `day ${day.index + 1}`}
        </span>
        <span className="truncate text-xs text-route-card-meta">
          <span className={cn(day.tone && TONE[day.tone])}>{date}</span> · 일정 {day.count}개
        </span>
      </span>
      {selected && <Check className="size-4.5 shrink-0 text-brand" strokeWidth={2.6} />}
    </button>
  );
}
