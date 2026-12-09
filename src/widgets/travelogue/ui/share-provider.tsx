"use client";

import { createContext, useContext, useState } from "react";

import { TravelogueShareSheet } from "./share-sheet";

/** 공유 시트를 여는 함수 — 그날에서 열면 그 날(0부터), 아니면 null */
type OpenShare = (day: number | null) => void;

const ShareContext = createContext<OpenShare | null>(null);

type TravelogueShareProviderProps = {
  tripId: string;
  /** 화면의 토스트로 알린다(토스트는 화면에 하나) */
  onToast: (text: string) => void;
  children: React.ReactNode;
};

/**
 * 「↗ 공유」 를 쓰는 화면(일정 · 여행 홈 · 여행기)을 감싼다 — 시트를 화면에 하나만 그리고, 버튼은 useTravelogueShare 로 연다.
 * 공유 링크로 보는 여행기처럼 감싸지 않은 곳에서는 훅이 null 이라 버튼이 없다
 */
export function TravelogueShareProvider({
  tripId,
  onToast,
  children,
}: TravelogueShareProviderProps) {
  const [asked, setAsked] = useState<{ day: number | null } | null>(null);
  return (
    <ShareContext value={(day) => setAsked({ day })}>
      {children}
      <TravelogueShareSheet
        tripId={tripId}
        open={asked !== null}
        day={asked?.day ?? null}
        onClose={() => setAsked(null)}
        onToast={onToast}
      />
    </ShareContext>
  );
}

/** 공유 시트를 여는 함수. 공유할 수 없는 곳(감싸지 않은 화면)이면 null — 버튼을 그리지 않는다 */
export function useTravelogueShare(): OpenShare | null {
  return useContext(ShareContext);
}
