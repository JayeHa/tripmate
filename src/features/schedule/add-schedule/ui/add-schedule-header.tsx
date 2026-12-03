"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";

import { cn } from "@/shared/lib/utils";

import type { DayOption } from "../lib/day-options";
import { AddScheduleDayMenu, TONE } from "./add-schedule-day-menu";

type AddScheduleHeaderProps = {
  days: DayOption[];
  dayIndex: number;
  /** 다른 날을 골랐을 때만 부른다 */
  onDayChange: (day: number) => void;
  onClose: () => void;
  /** 다이얼로그 제목(접근성 이름). 감싸는 쪽의 DialogTitle 을 넘긴다 */
  Title: React.ComponentType<{ className?: string; children: React.ReactNode }>;
};

/**
 * ✕ · 작은 윗줄 「일정 추가」 + 날짜 버튼 「day 1 10.31 (토) ⌄」. 누르면 머리 바로 아래에 날마다의 목록이 열린다.
 * 목록은 감싸는 본문(relative) 기준으로 겹쳐 그린다
 */
export function AddScheduleHeader({
  days,
  dayIndex,
  onDayChange,
  onClose,
  Title,
}: AddScheduleHeaderProps) {
  const [open, setOpen] = useState(false);
  const day = days[dayIndex];
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-3 px-4.5">
        <button type="button" aria-label="닫기" onClick={onClose} className="flex text-ink-900">
          <X className="size-6" strokeWidth={2} />
        </button>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-0.75">
          <Title className="text-xs font-bold text-route-card-meta">일정 추가</Title>
          {day && (
            <button
              type="button"
              aria-expanded={open}
              aria-label={`추가할 날 day ${day.index + 1} ${day.date} (${day.dow}) 바꾸기`}
              onClick={() => setOpen((o) => !o)}
              className={cn(
                "flex h-8.5 max-w-full items-center gap-1.5 rounded-[17px] pr-2 pl-3.5 text-base font-extrabold text-ink-900",
                open
                  ? "bg-brand-soft shadow-[inset_0_0_0_1.5px_var(--color-brand)]"
                  : "bg-[#F2F6FD]",
              )}
            >
              <span className="whitespace-nowrap">day {day.index + 1}</span>
              <span className={cn("truncate", day.tone && TONE[day.tone])}>
                {day.date} ({day.dow})
              </span>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand">
                <Chevron className="size-3.5 text-white" strokeWidth={2.6} />
              </span>
            </button>
          )}
        </div>
        <span className="w-6" />
      </div>
      {open && (
        <AddScheduleDayMenu
          days={days}
          dayIndex={dayIndex}
          onPick={(i) => {
            setOpen(false);
            if (i !== dayIndex) onDayChange(i);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
