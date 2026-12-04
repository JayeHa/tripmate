"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { useTripHolidays } from "@/entities/city";
import {
  type CrewMember,
  ratingsQuery,
  type ScheduleItem,
  useMoves,
  useScheduleItems,
  useVisitMarks,
  useVisitNotes,
  useVisitPhotos,
} from "@/entities/schedule-item";
import { useUser } from "@/entities/session";
import { useTrip } from "@/entities/trip";
import { useTripMembers } from "@/entities/trip-member";
import { todayISO } from "@/shared/lib/days";

import { buildTravelogueDays, todayOf } from "../lib/build";
import { travelogueTotals } from "../lib/travelogue";
import { type Travelogue, travelogueResult } from "./travelogue-result";

const NO_ITEMS: ScheduleItem[] = [];

/**
 * 여행기 — 일정 · 이동 · 다녀감 · 기록 글 · 사진 · 별점 · 멤버를 읽어 하루씩 엮는다. 새로 입력받는 것은 없다.
 * 오늘까지의 날(끝난 여행은 모든 날)만 열린다 — 다녀감을 고칠 수 있는 날과 같다.
 * 다녀감은 일정 화면과 같은 기기 저장을 쓴다(오프라인에서도 본 것은 보인다)
 */
export function useTravelogue(tripId: string): Travelogue {
  const { data: trip } = useTrip(tripId);
  const { data: items = NO_ITEMS, isSuccess: itemsReady } = useScheduleItems(tripId);
  const { data: moves } = useMoves(tripId);
  const [marks] = useVisitMarks(tripId);
  const userId = useUser().data?.id ?? null;
  const [notes] = useVisitNotes(tripId, userId);
  const photos = useVisitPhotos(tripId);
  const { data: ratings } = useQuery(ratingsQuery(tripId));
  const { data: members } = useTripMembers(tripId);
  const holidays = useTripHolidays(tripId, trip);
  const crew = useMemo(
    () =>
      (members ?? []).map((m): CrewMember => ({
        id: m.user_id,
        name: m.profile.display_name ?? "이름 없음",
        avatarUrl: m.profile.avatar_url,
      })),
    [members],
  );
  const { today, ended } = todayOf(trip, todayISO());
  const days = useMemo(
    () =>
      trip
        ? buildTravelogueDays({
            trip,
            items,
            moves,
            marks,
            notes,
            photos,
            ratings,
            members: crew,
            me: userId,
            today,
            ended,
          })
        : [],
    [trip, items, moves, marks, notes, photos, ratings, crew, userId, today, ended],
  );
  const totals = useMemo(() => travelogueTotals(days), [days]);
  return travelogueResult({
    trip,
    ready: trip !== undefined && itemsReady,
    days,
    totals,
    members: crew,
    today,
    holidays,
    me: userId,
  });
}
