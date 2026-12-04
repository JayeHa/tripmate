"use client";

import { useSyncExternalStore } from "react";

/** 여행기 보기 — 이어서(열린 날 전체를 한 번에) · 하루씩(하루 카드 → 그날 읽기) */
export type TravelogueMode = "all" | "one";

/** 기기별로 기억한다 — 모든 여행에 하나, 일행과 나누지 않는다 */
const KEY = "tm-travelogue-view";

let cache: TravelogueMode | null = null;
const listeners = new Set<() => void>();

/** 저장된 보기. 없거나 저장소가 막혔으면 하루씩 */
function read(): TravelogueMode {
  try {
    return localStorage.getItem(KEY) === "all" ? "all" : "one";
  } catch {
    return "one";
  }
}

/** 지금 보기 — 처음 한 번만 저장소에서 읽는다 */
function snapshot(): TravelogueMode {
  cache ??= read();
  return cache;
}

/** 보기가 바뀌면 알려 달라고 등록한다 */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 보기를 바꾸고 기억한다. 저장소가 막혔으면 이 화면을 여는 동안만 기억한다 */
function setMode(next: TravelogueMode) {
  cache = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // 저장할 수 없으면 이 화면에서만 기억한다
  }
  listeners.forEach((l) => l());
}

/**
 * 여행기의 「이어서 | 하루씩」 — 기본 하루씩, 마지막 선택을 기억한다(일정 토글과 같은 규칙).
 * 서버 렌더 · 하이드레이션 첫 렌더는 하루씩으로 그리고 그 뒤 저장된 값으로 바꾼다
 */
export function useTravelogueMode(): [TravelogueMode, (next: TravelogueMode) => void] {
  return [useSyncExternalStore(subscribe, snapshot, () => "one"), setMode];
}
