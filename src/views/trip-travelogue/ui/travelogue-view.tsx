"use client";

import { MediaShareContext } from "@/entities/schedule-item";
import {
  type SharedTravelogueData,
  useSharedTravelogue,
  useTravelogue,
} from "@/widgets/travelogue";

import { TravelogueScreen } from "./travelogue-screen";

type TripTravelogueViewProps = { tripId: string };

/** 여행기(멤버) — 쿼리로 읽어 그린다. 목록의 ‹ 는 일정으로 */
export function TripTravelogueView({ tripId }: TripTravelogueViewProps) {
  const t = useTravelogue(tripId);
  return (
    <TravelogueScreen
      t={t}
      tripId={tripId}
      base={`/trips/${tripId}/travelogue`}
      exit={`/trips/${tripId}/schedule`}
    />
  );
}

type SharedTravelogueViewProps = { token: string; data: SharedTravelogueData };

/**
 * 공유 링크로 보는 여행기(`/t/{token}`) — 로그인 없이, 서버가 토큰으로 읽어 준 재료로 그린다.
 * 사진 · 영상 주소는 공유 라우트에서 받는다(MediaShareContext). 나갈 곳이 없어 목록에 ‹ 가 없다
 */
export function SharedTravelogueView({ token, data }: SharedTravelogueViewProps) {
  const t = useSharedTravelogue(data);
  return (
    <MediaShareContext value>
      <TravelogueScreen t={t} tripId={data.trip.id} base={`/t/${token}`} exit={null} />
    </MediaShareContext>
  );
}
