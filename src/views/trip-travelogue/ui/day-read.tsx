import Link from "next/link";

import type { CrewMember } from "@/entities/schedule-item";
import type { Trip } from "@/entities/trip";
import { cn } from "@/shared/lib/utils";
import type { TravelogueDay } from "@/widgets/travelogue";

import { DateHead } from "./date-head";
import { DayEntries } from "./day-entries";

type DayReadProps = {
  tripId: string;
  trip: Trip;
  days: readonly TravelogueDay[];
  day: TravelogueDay;
  /** 여행기 주소(검색값 없이) */
  base: string;
  holiday: string | null;
  uploader: (userId: string | null) => CrewMember | null;
  /** 일행이 있는 여행 — 별점 줄에 사람마다 별점 */
  shared: boolean;
};

/**
 * 그날 읽기 — 날짜 머리 → 장소 블록 · 이동(사이 28) → 여행 중 오늘이면 「지금 ○○에 있어요 · 이어서 쓰여요」 → 「‹ 이전 날 · 다음 날 ›」.
 * 다녀온 곳이 없으면 「아직 다녀온 곳이 없어요」
 */
export function DayRead({
  tripId,
  trip,
  days,
  day,
  base,
  holiday,
  uploader,
  shared,
}: DayReadProps) {
  return (
    <article className="flex flex-col bg-white pb-8">
      <DateHead startDate={trip.start_date} day={day} holiday={holiday} />
      <DayEntries tripId={tripId} day={day} uploader={uploader} shared={shared} />
      <DayNav days={days} day={day} base={base} />
    </article>
  );
}

type DayNavProps = { days: readonly TravelogueDay[]; day: TravelogueDay; base: string };

/** 맨 아래 「‹ 이전 날」(흰 + 테두리) · 「다음 날 ›」(검정) — 두 줄(회색 라벨 + 「DAY 3 · 제목」). 없거나 아직 안 간 날이면 흐리게 · 누를 수 없음 */
function DayNav({ days, day, base }: DayNavProps) {
  return (
    <nav className="grid grid-cols-2 gap-2.5 px-5 pt-10">
      <NavButton target={days[day.day - 1]} base={base} label="‹ 이전 날" dark={false} />
      <NavButton target={days[day.day + 1]} base={base} label="다음 날 ›" dark />
    </nav>
  );
}

type NavButtonProps = {
  target: TravelogueDay | undefined;
  base: string;
  label: string;
  dark: boolean;
};

/** 이전 · 다음 날 버튼(60 · r12) */
function NavButton({ target, base, label, dark }: NavButtonProps) {
  const className = cn(
    "flex h-15 flex-col justify-center gap-0.5 rounded-xl px-4",
    dark
      ? "items-end bg-ink-900 text-white"
      : "items-start border border-line bg-white text-ink-900",
    !target?.open && "pointer-events-none opacity-35",
  );
  const body = (
    <>
      <span className={cn("text-[11px]", dark ? "text-white/60" : "text-route-card-meta")}>
        {label}
      </span>
      <span className="max-w-full truncate text-[13px] font-extrabold">
        {target ? [`DAY ${target.day + 1}`, target.title].filter(Boolean).join(" · ") : "없음"}
      </span>
    </>
  );
  if (!target?.open)
    return (
      <div aria-disabled className={className}>
        {body}
      </div>
    );
  return (
    <Link href={`${base}?day=${target.day + 1}`} className={className}>
      {body}
    </Link>
  );
}
