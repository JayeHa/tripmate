import { type DayMode, DayModeToggle } from "@/entities/schedule-item";
import { DayChips } from "@/features/schedule/day-selector";

type MobileDayBarProps = {
  startDate: string;
  totalDays: number;
  day: number;
  onDayChange: (day: number) => void;
  holidayOf: (day: number) => string | null;
  mode: DayMode;
  onModeChange: (mode: DayMode) => void;
};

/**
 * 모바일 일정의 붙는 줄 — 날짜 칩(왼쪽, 칩만 가로로 스크롤) + 「계획 | 기록」(오른쪽 끝에 고정).
 * 「계획 | 기록」 이 여기 있어서 어느 날을 보고 있든 바꿀 수 있다.
 * 칩 칸은 오른쪽 20px 에서 투명해져(마스크) 세그먼트 앞에서 흐려지며 잘린다. 오른쪽 여백 20 은 끝까지 넘겼을 때 마지막 칩이 흐려지지 않게.
 * 밑줄은 감싸는 붙는 칸(mobile-schedule) 하나만 긋는다
 */
export function MobileDayBar({
  startDate,
  totalDays,
  day,
  onDayChange,
  holidayOf,
  mode,
  onModeChange,
}: MobileDayBarProps) {
  return (
    <div className="flex gap-2 pt-0.5 pr-4 pb-3">
      <div className="min-w-0 flex-1 mask-[linear-gradient(90deg,#000_calc(100%-20px),transparent)]">
        <DayChips
          startDate={startDate}
          totalDays={totalDays}
          value={day}
          onChange={onDayChange}
          holidayOf={holidayOf}
          className="border-b-0 py-0 pr-5 pl-4"
        />
      </div>
      {/* 첫 사용 말풍선이 가리키는 자리 — 세그먼트와 같은 크기 · 모서리 */}
      <div data-coach="mode" className="flex shrink-0 self-center rounded-memo">
        <DayModeToggle value={mode} onChange={onModeChange} />
      </div>
    </div>
  );
}
