"use client";

import type { ReactNode } from "react";

import { isTripGone, useTrip } from "@/entities/trip";
import { useRealtimeTrip } from "@/features/trip/realtime-sync";

import { TripGone } from "./trip-gone";

type TripShellProps = { tripId: string; children: ReactNode };

/**
 * 여행 화면 공통 — 일행의 변경을 실시간으로 받는다. 오프라인 안내는 화면 맨 위 띠(`widgets/connection-status`)가 한다.
 * 서버가 볼 수 없는 여행이라고 답하면 화면 대신 안내를 그린다 — 화면마다 여행이 없으면 뼈대만 그려 끝없이 머물렀다(#250).
 * 기기에 남은 옛 여행이 있어도 안내가 이긴다(나간 뒤 남은 캐시로 그리면 저장이 모두 실패한다)
 */
export function TripShell({ tripId, children }: TripShellProps) {
  useRealtimeTrip(tripId);
  const { error } = useTrip(tripId);
  if (isTripGone(error)) return <TripGone />;
  return children;
}
