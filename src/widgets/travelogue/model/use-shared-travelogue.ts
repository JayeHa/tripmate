"use client";

import { useMemo } from "react";

import {
  type CrewMember,
  marksOf,
  type Move,
  notesByItem,
  photosByItem,
  type PlaceRating,
  type ScheduleItem,
  type Visit,
  type VisitNote,
  type VisitPhoto,
} from "@/entities/schedule-item";
import { useCountryHolidays } from "@/shared/api/holidays";
import { todayISO } from "@/shared/lib/days";

import { buildTravelogueDays, todayOf, type TravelogueTrip } from "../lib/build";
import { travelogueTotals } from "../lib/travelogue";
import { type Travelogue, travelogueResult } from "./travelogue-result";

/** 공유 링크의 여행기 재료 — get_shared_travelogue(0094) 가 돌려주는 모양 */
export type SharedTravelogueData = {
  trip: TravelogueTrip & { country_code: string | null };
  items: ScheduleItem[];
  moves: Move[];
  visits: Visit[];
  notes: VisitNote[];
  photos: VisitPhoto[];
  ratings: PlaceRating[];
  members: { user_id: string; display_name: string | null; avatar_url: string | null }[];
};

/**
 * 공유 링크로 보는 여행기 — 서버가 토큰으로 읽어 준 재료를 로그인 화면과 같은 모양으로 엮는다.
 * 「나」 가 없어 별점 줄은 멤버 순서대로다. 공휴일은 여행 첫 도시의 나라로 받는다
 */
export function useSharedTravelogue(data: SharedTravelogueData): Travelogue {
  const { trip } = data;
  const holidays = useCountryHolidays(trip.country_code, trip.start_date, trip.end_date);
  const { today, ended } = todayOf(trip, todayISO());
  const members = useMemo(
    () =>
      data.members.map((m): CrewMember => ({
        id: m.user_id,
        name: m.display_name ?? "이름 없음",
        avatarUrl: m.avatar_url,
      })),
    [data.members],
  );
  const days = useMemo(
    () =>
      buildTravelogueDays({
        trip,
        items: data.items,
        moves: data.moves,
        marks: marksOf(data.visits),
        notes: notesByItem(data.notes),
        photos: photosByItem(data.photos),
        ratings: data.ratings,
        members,
        me: null,
        today,
        ended,
      }),
    [trip, data, members, today, ended],
  );
  const totals = useMemo(() => travelogueTotals(days), [days]);
  return travelogueResult({
    trip,
    ready: true,
    days,
    totals,
    members,
    today,
    holidays,
    me: null,
  });
}
