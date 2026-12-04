import { differenceInCalendarDays, parseISO } from "date-fns";

import {
  buildRouteDay,
  buildTimeline,
  type CrewMember,
  type Move,
  type PlaceRating,
  ratingsByItem,
  type ScheduleItem,
  type VisitMarks,
  type VisitNotesByItem,
  type VisitPhotosByItem,
} from "@/entities/schedule-item";
import type { Trip } from "@/entities/trip";
import { dayCount, dayOfWeek } from "@/shared/lib/days";

import { type DayInput, type TravelogueDay, travelogueDays } from "./travelogue";

/** 여행기에 쓰는 여행 칸 — 공유 링크도 이것만 받는다 */
export type TravelogueTrip = Pick<
  Trip,
  "id" | "title" | "start_date" | "end_date" | "day_summaries"
>;

/** 여행 중 오늘(0부터) — 여행 전 · 끝난 뒤면 null. 끝났는지도. today 는 「오늘」(YYYY-MM-DD) */
export function todayOf(trip: TravelogueTrip | undefined, today: string) {
  if (!trip) return { today: null, ended: false };
  const index = differenceInCalendarDays(parseISO(today), parseISO(trip.start_date));
  const days = dayCount(trip.start_date, trip.end_date);
  return { today: index >= 0 && index < days ? index : null, ended: index >= days };
}

/** 여행기를 만들 재료 — 로그인 화면은 쿼리에서, 공유 링크는 get_shared_travelogue 에서 */
export type TravelogueSource = {
  trip: TravelogueTrip;
  items: readonly ScheduleItem[];
  moves: Move[] | undefined;
  marks: VisitMarks;
  notes: VisitNotesByItem;
  photos: VisitPhotosByItem;
  ratings: readonly PlaceRating[] | undefined;
  members: readonly CrewMember[];
  /** 나 — 별점 줄에서 먼저. 공유 링크는 null */
  me: string | null;
  /** 여행 중 오늘(0부터), 끝났는지 — todayOf */
  today: number | null;
  ended: boolean;
};

/**
 * 여행의 날마다 노선도 → 여행기 하루. 오늘까지의 날(끝난 여행은 모든 날)만 열린다 — 다녀감을 고칠 수 있는 날과 같다
 */
export function buildTravelogueDays(s: TravelogueSource): TravelogueDay[] {
  const { trip, items, today, ended } = s;
  const inputs = Array.from(
    { length: dayCount(trip.start_date, trip.end_date) },
    (_, day): DayInput => {
      const rows = buildTimeline(
        items.filter((it) => it.day_index === day),
        s.moves,
        dayOfWeek(trip.start_date, day),
      );
      return {
        day,
        stops: buildRouteDay(rows).stops,
        summary: trip.day_summaries[day] ?? null,
        open: ended || (today !== null && day <= today),
        today: day === today,
      };
    },
  );
  return travelogueDays(inputs, {
    marks: s.marks,
    notes: s.notes,
    photos: s.photos,
    ratings: ratingsByItem(s.ratings ?? [], items),
    members: s.members,
    me: s.me,
  });
}
