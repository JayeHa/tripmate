"use client";

import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { withOfflineFileUrls } from "@/shared/api/offline-files";
import { queryKeys } from "@/shared/api/query-keys";

import { fetchVisitPhotos, fetchVisitPhotoUrls } from "../api/visit-photos";
import { useMediaShare } from "./media-share";
import { photosByItem, type VisitPhotosByItem } from "./visit-photo";

/** 읽기 주소를 다시 받는 간격 — 1시간 만료 전에 */
const URL_STALE_MS = 50 * 60 * 1000;

/** 기록 사진 줄의 조회 정의 — 화면 훅과 오프라인용으로 받기가 같이 쓴다 */
export const visitPhotosQuery = (tripId: string) =>
  queryOptions({
    queryKey: queryKeys.visitPhotos(tripId),
    queryFn: () => fetchVisitPhotos(tripId),
  });

/** 그 여행의 기록 사진(일행이 올린 것까지) — 일정 id → 순서대로 */
export function useVisitPhotos(tripId: string): VisitPhotosByItem {
  const { data } = useQuery(visitPhotosQuery(tripId));
  return useMemo(() => photosByItem(data ?? []), [data]);
}

/**
 * 사진을 볼 주소 — 키 묶음이 같으면(순서는 상관없다) 다시 받지 않는다. 기기에는 저장하지 않는다(주소가 만료된다).
 * 공유 링크로 보는 화면이면(`MediaShareContext`) 로그인 없이 부르는 공유 라우트에서 받는다.
 * 받는 동안 앞 주소를 그대로 둔다 — 사진 하나를 더해도 모든 썸네일이 깜빡이지 않게. 오프라인이면 token 없는 주소(서비스 워커가 저장해 둔 사진)
 */
export function useVisitPhotoUrls(tripId: string, keys: readonly string[]) {
  const sorted = [...keys].sort();
  const shared = useMediaShare();
  const query = useQuery({
    queryKey: [...queryKeys.visitPhotos(tripId), shared ? "shared-urls" : "urls", ...sorted],
    queryFn: () => fetchVisitPhotoUrls(tripId, sorted, shared),
    enabled: sorted.length > 0,
    placeholderData: keepPreviousData,
    staleTime: URL_STALE_MS,
    gcTime: URL_STALE_MS,
    refetchInterval: URL_STALE_MS,
  });
  return withOfflineFileUrls(query, "visit-photos", sorted);
}
