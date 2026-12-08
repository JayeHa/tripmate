import { type DayMode, durationText, type RouteDay, VisitProgress } from "@/entities/schedule-item";
import { dateTone, dayParts } from "@/shared/lib/days";
import { cn } from "@/shared/lib/utils";
import type { SourcedWeatherDay } from "@/shared/lib/weather-days";
import { DayWeatherLines } from "@/shared/ui/weather";

import type { DayRecord } from "../../lib/day-record";
import { DATE_TONE } from "../date-tone";
import { DayEndCard, TravelogueButton } from "./travelogue-entry";

const NO_URLS: Readonly<Record<string, string>> = {};

type RouteDayHeaderProps = {
  startDate: string;
  day: number;
  route: RouteDay;
  /** 하루 요약(편집 모드에서 쓴다) */
  summary?: string | null;
  /** 여행지 공휴일 이름 — 날짜 옆에 빨갛게 */
  holiday?: string | null;
  weather?: SourcedWeatherDay | null;
  /** 「계획 | 기록」(화면 전체에 하나) */
  mode: DayMode;
  /** 기록 모드 — 그날 다녀옴 · 패스 · 사진 · 글 · 별점 개수(계획 모드는 모두 0) */
  rec: DayRecord;
  /** 기록 모드 — 그날 읽기(여행기) 주소. 아직 열리지 않은 날은 null — 「📖 여행기로 보기」 · 하루 끝 카드가 없다 */
  travelogueHref?: string | null;
  /** 여행 중 오늘 — 하루 끝 카드 「오늘의 기록」 */
  today?: boolean;
  /** 기록 사진 썸네일 키 → 읽기 주소(하루 끝 카드) */
  thumbUrls?: Readonly<Record<string, string>>;
};

/**
 * 노선도의 day 머리 — 「11.2 (월) 공휴일」(12/700 회색) + 「day 3」(22/800) · 날씨 ·
 * 계획은 하루 요약 · 요약 칩, 기록은 진행 막대 「4 / 13곳 다녀왔어요」 + 「📖 여행기로 보기」(그날 읽기).
 * 그날을 다 체크했고 기록(사진 · 글)이 있으면 「📖 여행기로 보기」 대신 하루 끝 카드를 둔다.
 * 첫 역 앞의 메모는 머리가 아니라 목록 맨 위의 메모 카드다. `data-day-head` 는 보기를 바꿀 때 보던 자리를 재는 표시다
 */
export function RouteDayHeader({
  startDate,
  day,
  route,
  summary,
  holiday,
  weather,
  mode,
  rec,
  travelogueHref = null,
  today = false,
  thumbUrls = NO_URLS,
}: RouteDayHeaderProps) {
  const { date, dow } = dayParts(startDate, day);
  const tone = dateTone(startDate, day, !!holiday);
  return (
    <div data-day-head className="flex flex-col gap-2.5 px-5 pt-4 pb-1.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="flex min-w-0 items-baseline gap-1.5 text-xs font-bold text-ink-350">
          <span className={cn("shrink-0", tone && DATE_TONE[tone])}>
            {date} ({dow})
          </span>
          {holiday && <span className="truncate text-holiday">{holiday}</span>}
        </span>
        <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink-900">
          day {day + 1}
        </h2>
      </div>
      {weather && <DayWeatherLines weather={weather} />}
      {mode === "record" ? (
        route.totals.places > 0 && (
          <>
            <VisitProgress
              done={rec.done}
              passed={rec.passed}
              total={route.totals.places}
              photos={rec.photos}
              notes={rec.notes}
              rated={rec.rated}
            />
            {travelogueHref &&
              (rec.allChecked && rec.hasRecord ? (
                <DayEndCard
                  day={day}
                  today={today}
                  title={summary?.trim() || null}
                  rec={rec}
                  href={travelogueHref}
                  thumbUrls={thumbUrls}
                />
              ) : (
                <TravelogueButton
                  day={day}
                  href={travelogueHref}
                  done={rec.done}
                  photos={rec.photos}
                />
              ))}
          </>
        )
      ) : (
        <PlanSummary route={route} summary={summary} />
      )}
    </div>
  );
}

type PlanSummaryProps = Pick<RouteDayHeaderProps, "route" | "summary">;

/**
 * 계획 모드 — 하루 요약 · 요약 칩(「🚇 대중교통 2시간 5분」 · 「🚕 택시 15분」 · 「🚶 도보 25분」 · 「9곳」, 0 이면 그 칩은 뺀다).
 * 택시로 고른 구간은 대중교통에 넣지 않고 따로 센다
 */
function PlanSummary({ route, summary }: PlanSummaryProps) {
  const { transit, walk, taxi, places } = route.totals;
  return (
    <>
      {summary && <p className="text-[13px]/normal text-pretty text-route-walk-text">{summary}</p>}
      {places > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {transit > 0 && (
            <span className={cn(CHIP, "bg-route-transit-soft text-route-transit-text")}>
              🚇 대중교통 {durationText(transit)}
            </span>
          )}
          {taxi > 0 && <span className={cn(CHIP, PLAIN)}>🚕 택시 {durationText(taxi)}</span>}
          {walk > 0 && <span className={cn(CHIP, PLAIN)}>🚶 도보 {durationText(walk)}</span>}
          <span className={cn(CHIP, PLAIN)}>{places}곳</span>
        </div>
      )}
    </>
  );
}

/** 요약 칩 — 12/700 · 안쪽 5 10 · r12 */
const CHIP = "rounded-card px-2.5 py-1.25 text-xs font-bold";
/** 도보 · 장소 수 칩 — 회색 목록 바탕 위라 흰 바탕 + 1px 안쪽 테두리 */
const PLAIN = "bg-white text-route-walk-text shadow-[inset_0_0_0_1px_#E9EBEE]";
