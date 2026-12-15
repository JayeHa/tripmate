"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/shared/api/query-keys";
import type { ExchangeRates } from "@/shared/lib/money";

import {
  addTripCurrency,
  changeHomeCurrency,
  createTrip,
  deleteTrip,
  fetchTrip,
  fetchTrips,
  rotateInviteToken,
  saveTripRates,
  setTripRate,
  updateTripDates,
  updateTripTitle,
} from "../api/trips";
import { isTripGone } from "../lib/trip-gone";

export function useTrips({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: queryKeys.trips.all, queryFn: fetchTrips, enabled });
}

/**
 * 여행 하나의 조회 정의 — 화면 훅과 오프라인용으로 받기가 같이 쓴다.
 * 볼 수 없는 여행(isTripGone)은 다시 해도 같아서 다시 시도하지 않는다 — 다시 시도는 탭이 안 보이면 멈춰, 오류가 늦게 확정된다
 */
export const tripQuery = (tripId: string) =>
  queryOptions({
    queryKey: queryKeys.trips.detail(tripId),
    queryFn: () => fetchTrip(tripId),
    retry: (count, error) => !isTripGone(error) && count < 1,
  });

export function useTrip(tripId: string) {
  return useQuery(tripQuery(tripId));
}

export function useCreateTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTrip,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trips.all }),
  });
}

/**
 * 여행 제목 바꾸기(여행 홈 「편집」) — 받은 여행으로 바로 바꾸고 목록만 다시 읽는다.
 * 여행 키 아래의 일정 · 지출은 제목과 상관없어서 exact 로 목록 하나만
 */
export function useUpdateTripTitle(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => updateTripTitle(tripId, title),
    onSuccess: (trip) => {
      qc.setQueryData(queryKeys.trips.detail(tripId), trip);
      void qc.invalidateQueries({ queryKey: queryKeys.trips.all, exact: true });
    },
  });
}

/**
 * 기준 화폐 바꾸기 — 여행 환율 · 지출별 환율 · 송금 기록이 함께 바뀌므로 그 여행 아래 쿼리를 모두 다시 읽는다
 * (지출 · 송금 기록 키는 여행 키 아래에 있다)
 */
export function useChangeHomeCurrency(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      from,
      currency,
      rates,
      factor,
    }: {
      from: string;
      currency: string;
      rates: ExchangeRates;
      factor: number;
    }) => changeHomeCurrency(tripId, from, currency, rates, factor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.trips.all });
      void qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId) });
    },
  });
}

/** 「다른 통화 추가」 — 끝나면 여행을 다시 읽어 통화 목록 · 환율에 보인다 */
export function useAddTripCurrency(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      home,
      code,
      rate,
    }: {
      home: string;
      code: string;
      rate: { unit: number; value: number };
    }) => addTripCurrency(tripId, home, code, rate),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId), exact: true }),
  });
}

/**
 * 여행 환율 하나 바꾸기(여행 홈 환율 계산기) — 끝나면 여행을 다시 읽는다. 지출 환산은 화면이 여행 환율로 계산해서 따로 다시 읽을 것이 없다
 */
export function useSetTripRate(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      home,
      code,
      rate,
    }: {
      home: string;
      code: string;
      rate: { unit: number; value: number };
    }) => setTripRate(tripId, home, code, rate),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId), exact: true }),
  });
}

/** 여행 환율 저장(설정 「환율」 창) — 끝나면 여행을 다시 읽는다 */
export function useSaveTripRates(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      home,
      changes,
    }: {
      home: string;
      changes: { set: ExchangeRates; remove: string[] };
    }) => saveTripRates(tripId, home, changes),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId), exact: true });
    },
  });
}

/** 기간 변경은 여행과 그 일정·경로·지출을 함께 바꾼다 */
export function useUpdateTripDates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateTripDates,
    onSuccess: (_, { tripId }) => {
      void qc.invalidateQueries({ queryKey: queryKeys.trips.all });
      void qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId) });
      void qc.invalidateQueries({ queryKey: queryKeys.scheduleItems(tripId) });
      void qc.invalidateQueries({ queryKey: queryKeys.dayRoutes(tripId) });
      void qc.invalidateQueries({ queryKey: queryKeys.expenses(tripId) });
    },
  });
}

/**
 * 여행 삭제. 끝나면 이 여행의 캐시(일정 · 지출 등 여행 키 아래 전부)를 지우고 목록만 다시 읽는다.
 * 여행 키 전체를 다시 읽으면 아직 열려 있는 여행 화면의 쿼리가 빈 값 · 오류 재시도로 바뀌고,
 * 그게 끝나야 onSuccess 가 끝나서 화면 이동이 늦어진다
 */
export function useDeleteTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteTrip,
    onSuccess: (_data, tripId) => {
      qc.removeQueries({ queryKey: queryKeys.trips.detail(tripId) });
      return qc.invalidateQueries({ queryKey: queryKeys.trips.all, exact: true });
    },
  });
}

export function useRotateInviteToken(tripId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => rotateInviteToken(tripId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trips.detail(tripId) }),
  });
}
