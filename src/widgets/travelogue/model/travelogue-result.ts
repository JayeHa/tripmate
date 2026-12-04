import type { CrewMember } from "@/entities/schedule-item";
import { holidayName } from "@/shared/lib/country-holidays";
import { dayIndexToDate } from "@/shared/lib/days";

import type { TravelogueTrip } from "../lib/build";
import { type TravelogueDay, type travelogueTotals } from "../lib/travelogue";

/** 여행기 화면이 그리는 것 — 로그인 화면(useTravelogue)과 공유 링크(useSharedTravelogue)가 같은 모양을 낸다 */
export type Travelogue = {
  trip: TravelogueTrip | undefined;
  ready: boolean;
  days: TravelogueDay[];
  totals: ReturnType<typeof travelogueTotals>;
  members: CrewMember[];
  /** 여행 중(오늘이 여행 안) — 커버에 「여행 중」 */
  traveling: boolean;
  /** 그 날(0부터)의 여행지 공휴일 이름. 아니거나 아직 모르면 null */
  holidayOf: (day: number) => string | null;
  /** 올린 사람 — 혼자 여행이거나 나간 사람이면 null(그리지 않는다) */
  uploader: (userId: string | null) => CrewMember | null;
};

type ResultInput = {
  trip: TravelogueTrip | undefined;
  ready: boolean;
  days: TravelogueDay[];
  totals: ReturnType<typeof travelogueTotals>;
  members: CrewMember[];
  today: number | null;
  holidays: Parameters<typeof holidayName>[0] | undefined;
  /** 올린 사람을 모를 때(id 없음) 쓰는 사람 — 로그인 화면은 나, 공유 링크는 없음 */
  me: string | null;
};

/** 두 훅의 결과를 같은 모양으로 — 공휴일 · 올린 사람 찾기 */
export function travelogueResult(r: ResultInput): Travelogue {
  const { trip, members, holidays, me } = r;
  return {
    trip,
    ready: r.ready,
    days: r.days,
    totals: r.totals,
    members,
    traveling: r.today !== null,
    holidayOf: (day) =>
      trip && holidays ? holidayName(holidays, dayIndexToDate(trip.start_date, day)) : null,
    uploader: (id) =>
      members.length > 1 ? (members.find((m) => m.id === (id ?? me)) ?? null) : null,
  };
}
