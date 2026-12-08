"use client";

import { useSearchParams } from "next/navigation";

import type { Travelogue } from "@/widgets/travelogue";

import { type TravelogueMode, useTravelogueMode } from "../model/use-travelogue-mode";
import { ContinuousRead, dayAnchor } from "./continuous-read";
import { Cover } from "./cover";
import { DayCard } from "./day-card";
import { DayRead } from "./day-read";
import { DayToc } from "./day-toc";
import { TopBar } from "./top-bar";
import { ViewToggle } from "./view-toggle";

type TravelogueScreenProps = {
  t: Travelogue;
  tripId: string;
  /** 여행기 주소(검색값 없이) — 로그인 화면 `/trips/{id}/travelogue`, 공유 링크 `/t/{token}` */
  base: string;
  /** 목록에서 ‹ 로 나가는 곳. 공유 링크는 null */
  exit: string | null;
};

/**
 * 여행기 — 기록을 일정 순서대로 엮어 읽는 화면. 커버 아래 「이어서 | 하루씩」(기본 하루씩, 기기별 기억).
 * 하루씩: 하루 카드 목록 → 카드를 누르면 그날 읽기(`?day=2`). 이어서: 열린 날 전체를 한 번에.
 * `?day=` 는 보기와 상관없이 그날 읽기다(진입 버튼이 그날을 연다). 열리지 않은 날 · 범위 밖의 day 는 첫 화면으로 보인다.
 * PC 는 왼쪽에 day 목차, 가운데 680 칼럼
 */
export function TravelogueScreen({ t, tripId, base, exit }: TravelogueScreenProps) {
  const [mode, setMode] = useTravelogueMode();
  const asked = Number(useSearchParams().get("day")) - 1;
  const current = t.days.find((d) => d.day === asked && d.open) ?? null;
  if (!t.ready || !t.trip) return <main className="flex-1 bg-surface-sunken" aria-busy />;
  const all = mode === "all" && !current;
  return (
    <main
      className={
        all ? "flex flex-1 flex-col bg-white" : "flex flex-1 flex-col bg-surface-sunken lg:bg-white"
      }
    >
      <div className="w-full lg:mx-auto lg:flex lg:max-w-262 lg:gap-10 lg:px-10 lg:pt-6 lg:pb-12">
        <DayToc
          trip={t.trip}
          days={t.days}
          current={current?.day ?? null}
          base={base}
          hrefOf={(day) =>
            mode === "all" ? `${base}#${dayAnchor(day)}` : `${base}?day=${day + 1}`
          }
          holidayOf={t.holidayOf}
        />
        <div className="min-w-0 flex-1 lg:max-w-170">
          <TopBar
            trip={t.trip}
            exit={exit}
            day={current}
            base={base}
            holiday={current ? t.holidayOf(current.day) : null}
          />
          {current ? (
            <DayRead
              tripId={tripId}
              trip={t.trip}
              days={t.days}
              day={current}
              base={base}
              holiday={t.holidayOf(current.day)}
              uploader={t.uploader}
              shared={t.members.length > 1}
            />
          ) : (
            <Overview t={t} tripId={tripId} base={base} mode={mode} onMode={setMode} />
          )}
        </div>
      </div>
    </main>
  );
}

type OverviewProps = {
  t: Travelogue;
  tripId: string;
  base: string;
  mode: TravelogueMode;
  onMode: (mode: TravelogueMode) => void;
};

/** 첫 화면 — 커버 + 토글, 그 아래 하루씩이면 하루 카드(바탕 회색, 사이 14) · 이어서면 열린 날 전체(흰 바탕) */
function Overview({ t, tripId, base, mode, onMode }: OverviewProps) {
  if (!t.trip) return null;
  const top = (
    <div className="flex flex-col">
      <Cover
        trip={t.trip}
        totals={t.totals}
        members={t.members}
        traveling={t.traveling}
        onWhite={mode === "all"}
      />
      <ViewToggle mode={mode} onChange={onMode} />
    </div>
  );
  if (mode === "all") {
    return (
      <>
        <div className="px-4 pb-1.5 lg:px-0">{top}</div>
        <ContinuousRead
          tripId={tripId}
          trip={t.trip}
          days={t.days}
          holidayOf={t.holidayOf}
          uploader={t.uploader}
          shared={t.members.length > 1}
        />
      </>
    );
  }
  return (
    <div className="flex flex-col gap-3.5 px-4 pb-8 lg:px-0">
      {top}
      {t.days.map((d) => (
        <DayCard
          key={d.day}
          tripId={tripId}
          startDate={t.trip?.start_date ?? ""}
          day={d}
          href={`${base}?day=${d.day + 1}`}
          holiday={t.holidayOf(d.day)}
        />
      ))}
    </div>
  );
}
