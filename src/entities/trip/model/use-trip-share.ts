"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/shared/api/query-keys";

import { createTripShare, disableTripShare, fetchTripShareToken } from "../api/shares";

/** 여행기 공유 링크의 켜진 토큰(없으면 null). enabled 가 false 면 읽지 않는다(창이 닫혀 있을 때) */
export function useTripShareToken(tripId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.trips.share(tripId),
    queryFn: () => fetchTripShareToken(tripId),
    enabled,
  });
}

/** 공유 링크 만들기(있으면 그 링크) — 받은 토큰을 바로 캐시에 둔다 */
export function useCreateTripShare(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createTripShare(tripId),
    onSuccess: (token) => qc.setQueryData(queryKeys.trips.share(tripId), token),
  });
}

/** 공유 링크 끄기 */
export function useDisableTripShare(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => disableTripShare(tripId),
    onSuccess: () => qc.setQueryData(queryKeys.trips.share(tripId), null),
  });
}
