import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { useTravelogueShare } from "@/features/trip/share-travelogue";
import { NAV } from "@/shared/lib/nav-transition";
import { cn } from "@/shared/lib/utils";
import { type TravelogueDay, type TravelogueTrip } from "@/widgets/travelogue";

import { DayDate } from "./day-date";

type TopBarProps = {
  trip: TravelogueTrip;
  /** 그날 읽기면 그 날, 목록이면 null */
  day: TravelogueDay | null;
  /** 여행기 주소(검색값 없이) */
  base: string;
  /** 목록에서 ‹ 로 나가는 곳(일정). 공유 링크는 나갈 곳이 없어 null — ‹ 가 없다 */
  exit: string | null;
  holiday: string | null;
};

/**
 * 위 막대(52, 흰 바탕 · 붙음) — ‹ · 「여행기」. 그날 읽기면 「DAY 2 · 러닝 & 신주쿠」 + 아래 날짜(12 회색).
 * ‹ 는 목록에서 일정으로(공유 링크는 없다), 그날 읽기에서 목록으로(검색값만 바뀌어 전환 없이).
 * 오른쪽 「↗ 공유」(34 pill) — 그날 읽기면 범위에 그날이 생긴다. 공유 링크로 보는 여행기에는 없다
 */
export function TopBar({ trip, day, base, exit, holiday }: TopBarProps) {
  const share = useTravelogueShare();
  const title = day ? [`DAY ${day.day + 1}`, day.title].filter(Boolean).join(" · ") : "여행기";
  return (
    <header className="sticky top-(--shell-top) z-20 flex h-13 items-center gap-2 border-b border-line-card bg-white px-2 lg:px-0">
      {day ? (
        <Link
          href={base}
          aria-label="목록으로"
          className="flex size-10 items-center justify-center text-ink-900"
        >
          <ChevronLeft className="size-6" strokeWidth={2.2} />
        </Link>
      ) : (
        exit && (
          <Link
            href={exit}
            transitionTypes={NAV.back}
            aria-label="일정으로"
            className="flex size-10 items-center justify-center text-ink-900"
          >
            <ChevronLeft className="size-6" strokeWidth={2.2} />
          </Link>
        )
      )}
      <div className={cn("flex min-w-0 flex-col", !day && !exit && "pl-3 lg:pl-0")}>
        <h1 className="truncate text-base font-extrabold text-ink-900">{title}</h1>
        {day && (
          <DayDate
            startDate={trip.start_date}
            day={day.day}
            holiday={holiday}
            className="truncate text-xs text-route-card-meta"
          />
        )}
      </div>
      {share && (
        <button
          type="button"
          onClick={() => share(day?.day ?? null)}
          className="mr-2 ml-auto flex h-8.5 shrink-0 items-center rounded-full border border-line bg-white px-3 text-[13px] font-bold text-ink-900 lg:mr-0"
        >
          ↗ 공유
        </button>
      )}
    </header>
  );
}
